const avatarImages = import.meta.glob("../assets/avatars/*.webp", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

export function getAvatarImageUrl(filename) {
  return avatarImages[`../assets/avatars/${filename}`];
}
