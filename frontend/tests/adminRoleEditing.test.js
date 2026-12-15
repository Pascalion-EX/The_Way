import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { transformWithEsbuild } from "vite";
import { hasProtectedAccountRole } from "../../shared/accountProtection.mjs";

const source = (await readFile(new URL("../src/Pages/Admin.jsx", import.meta.url), "utf8"))
  .replace("export default Admin;", "export { UserRoleEditor };");
const { code } = await transformWithEsbuild(source, "Admin.jsx", { loader: "jsx", format: "cjs", jsx: "automatic" });
const nodeText = (node) => Array.isArray(node) ? node.map(nodeText).join("") :
  node == null || typeof node === "boolean" ? "" : typeof node !== "object" ? String(node) : nodeText(node.props?.children);
function find(node, predicate) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) return node.map((child) => find(child, predicate)).find(Boolean) || null;
  return predicate(node) ? node : find(node.props?.children, predicate);
}

function mountRoleEditor(user) {
  const saved = [];
  const state = [];
  let cursor = 0;
  const jsx = (type, props) => ({ type, props });
  const module = { exports: {} };
  runInNewContext(code, {
    module,
    require(specifier) {
      if (specifier === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (specifier === "react") return {
        useState(initial) {
          const index = cursor++;
          if (!(index in state)) state[index] = initial;
          return [state[index], (next) => { state[index] = typeof next === "function" ? next(state[index]) : next; }];
        },
      };
      if (specifier.includes("accountProtection")) return { hasProtectedAccountRole };
      if (specifier.includes("AppContent")) return { AppContent: {} };
      if (["axios", "react-toastify", "lucide-react"].includes(specifier) || specifier.includes("/Components/")) return {};
      throw new Error(`Unexpected import: ${specifier}`);
    },
  });
  const render = (canEditAllRoles = false) => {
    cursor = 0;
    return module.exports.UserRoleEditor({
      user,
      canEditAllRoles,
      onSave: async (_, role) => { saved.push(role); return true; },
    });
  };
  return { render, saved };
}

const roleSelect = (tree) => find(tree, (node) => node.type === "select");
const roleOption = (tree, role) => find(tree, (node) => node.type === "option" && node.props.value === role);
const saveButton = (tree) => find(tree, (node) => node.type === "button" && nodeText(node) === "Save role");

test("admin role edits map a sole retired role to servant on save", async () => {
  for (const originalRoles of [["Leader", "servant"], "leader"]) {
    const user = { _id: "existing-user", name: "Existing user", role: originalRoles };
    const { render, saved } = mountRoleEditor(user);
    render().props.onClick();
    const editor = render();
    assert.deepEqual(saved, [], "Opening the editor must not change the stored role");
    assert.equal(roleSelect(editor).props.value, "servant");
    await saveButton(editor).props.onClick();
    assert.deepEqual(saved, ["servant"]);
    assert.deepEqual(user.role, originalRoles, "The displayed user object is only updated after the API saves successfully");
  }
});

test("legacy accounts with multiple roles require an explicit choice and save only the latest selection", async () => {
  const user = { name: "Existing user", role: ["parent", "leader"] };
  const { render, saved } = mountRoleEditor(user);
  render().props.onClick();
  const editor = render();
  assert.equal(roleSelect(editor).props.value, "");
  assert.equal(saveButton(editor).props.disabled, true);
  await saveButton(editor).props.onClick();
  assert.deepEqual(saved, []);

  roleSelect(editor).props.onChange({ target: { value: "parent" } });
  roleSelect(render()).props.onChange({ target: { value: "servant" } });
  assert.equal(roleSelect(render()).props.value, "servant");
  await saveButton(render()).props.onClick();
  assert.deepEqual(saved, ["servant"]);
  assert.deepEqual(user.role, ["parent", "leader"]);
});

test("regular admins can edit their ordinary roles and only Pascal or Pamela get the protected options", async () => {
  const admin = mountRoleEditor({ name: "Admin", role: ["admin"] });
  admin.render().props.onClick();
  const adminEditor = admin.render();
  assert.ok(roleOption(adminEditor, "servant"));
  assert.equal(roleOption(adminEditor, "pascal"), null);
  assert.equal(roleOption(adminEditor, "pamela"), null);

  for (const currentRole of ["pascal", "pamela"]) {
    const { render, saved } = mountRoleEditor({ name: "Protected user", role: [currentRole] });
    render(true).props.onClick();
    const editor = render(true);
    const nextRole = currentRole === "pascal" ? "pamela" : "pascal";
    assert.equal(roleSelect(editor).props.value, currentRole);
    assert.ok(roleOption(editor, nextRole));
    roleSelect(editor).props.onChange({ target: { value: nextRole } });
    await saveButton(render(true)).props.onClick();
    assert.deepEqual(saved, [nextRole]);
  }
});
