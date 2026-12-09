import ContentImage from "../Components/ContentImage.jsx";
import Pagination from "../Components/Pagination.jsx";
import usePaginatedList from "../hooks/usePaginatedList.js";
import React, { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContent } from "../Context/AppContent.js";
import axios from "../utils/axios";
import { toast } from "react-toastify";

import Navbar from "@/Components/Navbar.jsx";

const Games = () => {
  const navigate = useNavigate();
  const { backendUrl, userData, isLoggedin } = useContext(AppContent);

  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("0");

  const canManageGames = useMemo(() => {
    const allowedRoles = ["pascal", "admin", "servant", "pamela"];

    const roles = Array.isArray(userData?.role)
      ? userData.role
      : userData?.role
      ? [userData.role]
      : [];

    return roles.some((role) => allowedRoles.includes(role));
  }, [userData]);

  const { items: games, loading, pagination, setPage, setFilters, refresh } = usePaginatedList({
    url: `${backendUrl}/api/games`,
    dataKey: "games",
    initialFilters: { search: "", year: "" },
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ search, year: yearFilter });
  };

  const clearFilters = () => {
    setSearch("");
    setYearFilter("0");
    setFilters({ search: "", year: "" });
  };

  const deleteGameHandler = async (gameId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this game?"
    );

    if (!confirmDelete) return;

    try {
      const { data } = await axios.delete(`${backendUrl}/api/games/${gameId}`);

      if (data.success) {
        toast.success(data.message || "Game deleted successfully");
        refresh();
      } else {
        toast.error(data.message || "Failed to delete game");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const handleViewGame = (game) => {
    navigate(`/games/${game._id}`);
  };

  const handleEditGame = (game) => {
    navigate(`/games/${game._id}/edit`);
  };

  return (

      <div className="relative isolate grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-transparent">
        {/* Desktop Visual Section */}
        <div className="relative hidden overflow-hidden lg:block">

          <div className="relative z-10 flex h-screen items-center justify-center px-12">
            <div className="max-w-md">
              <p className="text-sm font-medium uppercase tracking-[0.3em] text-gray-700 drop-shadow-md">
                Saint George Church Games
              </p>

              <h1 className="mt-5 text-5xl font-semibold leading-tight text-gray-900">
                Let everything you do be done in love.
              </h1>
            </div>
          </div>
        </div>
        <Navbar/>
        {/* Main Content */}
        <main className="min-w-0 px-4 pb-10 pt-40 sm:px-8 lg:px-12 lg:pb-28 lg:pt-38 xl:px-16">
          <div className="mx-auto w-full max-w-4xl rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
            {/* Header */}
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Games
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-500 sm:text-base">
                Search games, filter them by year, and manage them based on your
                role.
              </p>
            </div>

            {/* Search + Filters */}
            <form
              onSubmit={handleSearch}
              className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
            >
              <input
                type="text"
                placeholder="Search by title, name, or description"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 md:col-span-2"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <input
                type="number"
                min="0"
                max="12"
                step="1"
                aria-label="Filter by year (1–12; 0 for all years)"
                title="Year 1–12; 0 shows all years"
                placeholder="Year 1–12 (0 = all)"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              />

              <button
                type="submit"
                className="h-12 w-full rounded-xl bg-indigo-600 text-sm font-medium text-white shadow-md transition hover:bg-indigo-500"
              >
                Search
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="h-12 w-full rounded-xl border border-gray-300 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Clear
              </button>

              {canManageGames && (
                <button
                  type="button"
                  onClick={() => navigate("/create-game")}
                  className="h-12 w-full rounded-xl bg-black text-sm font-medium text-white shadow-md transition hover:bg-gray-700 md:col-span-2 xl:col-span-1"
                >
                  Create Game
                </button>
              )}
            </form>

            {/* Permission Notice */}
            {!canManageGames && isLoggedin && (
              <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm leading-6 text-gray-600 sm:p-5">
                Enjoy The Games of The Service
              </div>
            )}

            {/* Games */}
            <section aria-busy={loading} className="mt-8 sm:mt-10">
              {loading && games.length === 0 ? (
                <p role="status" className="text-sm text-gray-500">Loading games...</p>
              ) : games.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 text-sm text-gray-600 sm:p-6">
                  No games found.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  {games.map((game) => (
                    <article
                      key={game._id}
                      className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                    >
                      {/* Image */}
                      <ContentImage
                        thumbnail
                        loading="lazy"
                        decoding="async"
                        src={game.image}
                        alt={game.name}
                        className="h-40 w-full object-cover sm:h-48 lg:h-56"
                      />

                      {/* Card Body */}
                      <div className="p-4 sm:p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <h3 className="break-words text-xl font-semibold text-gray-900 sm:text-2xl">
                              {game.name}
                            </h3>
                          </div>

                          {canManageGames && (
                            <button
                              type="button"
                              onClick={() => deleteGameHandler(game._id)}
                              className="w-full rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 sm:w-auto"
                            >
                              Delete
                            </button>
                          )}
                        </div>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() => handleViewGame(game)}
                            className="w-full rounded-xl border-2 border-black px-6 py-2 text-base font-semibold text-black transition hover:bg-gray-100 sm:w-auto"
                          >
                            View
                          </button>

                          {canManageGames && (
                            <button
                              type="button"
                              onClick={() => handleEditGame(game)}
                              className="w-full rounded-xl bg-indigo-600 px-6 py-2 text-base font-semibold text-white transition hover:bg-indigo-500 sm:w-auto"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              <Pagination pagination={pagination} onPageChange={setPage} loading={loading} />
            </section>
          </div>
        </main>
      </div>
  );
};

export default Games;
