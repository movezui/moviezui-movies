// src/data/genres.ts
export interface GenreMeta {
  name: string;
  slug: string;
  description: string;
  color: string;
}

export const genreDetails: GenreMeta[] = [
  { name: "Drama", slug: "Drama", description: "Emotional, thought-provoking stories rooted in culture, depth, and human relationships.", color: "from-amber-600/20 to-amber-950/10 border-amber-500/30" },
  { name: "Comedy", slug: "Comedy", description: "Heartwarming humor, witty punchlines, and hilarious dynamics.", color: "from-yellow-500/20 to-yellow-950/10 border-yellow-500/30" },
  { name: "Action", slug: "Action", description: "Heroic battles, grand spectacles, and adrenaline-pumping confrontations.", color: "from-orange-600/20 to-orange-950/10 border-orange-500/30" },
  { name: "Thriller", slug: "Thriller", description: "Gripping suspense, high stakes, edge-of-seat twists, and psychological drama.", color: "from-red-600/20 to-red-950/10 border-red-500/30" },
  { name: "Romance", slug: "Romance", description: "Soulful love stories, passion, and touching melodies.", color: "from-pink-600/20 to-rose-950/10 border-pink-500/30" },
  { name: "Sci-Fi", slug: "Sci-Fi", description: "Mind-bending futuristic concepts, space odysseys, and speculative imagination.", color: "from-blue-600/20 to-blue-950/10 border-blue-500/30" },
  { name: "Crime", slug: "Crime", description: "Intense underworld sagas, investigative pursuits, and moral dilemmas.", color: "from-zinc-600/20 to-zinc-950/10 border-zinc-500/30" },
  { name: "Adventure", slug: "Adventure", description: "Scenic road trips, spirited voyages, and life-changing self-discoveries.", color: "from-cyan-600/20 to-cyan-950/10 border-cyan-500/30" },
  { name: "Family", slug: "Family", description: "Wholesome, generational entertainment celebrating togetherness and joy.", color: "from-emerald-600/20 to-emerald-950/10 border-emerald-500/30" },
  { name: "Historical", slug: "Historical", description: "Epic period sagas commemorating folklore, heritage, and pivotal eras.", color: "from-amber-700/20 to-amber-950/10 border-amber-600/30" },
  { name: "Horror", slug: "Horror", description: "Ancient folklore, psychological darkness, and occult mysteries.", color: "from-purple-900/30 to-purple-950/10 border-purple-500/30" },
  { name: "Mystery", slug: "Mystery", description: "Intriguing secrets, hidden identities, and clever investigative quests.", color: "from-indigo-900/30 to-indigo-950/10 border-indigo-500/30" },
  { name: "Biography", slug: "Biography", description: "True-life portraits of remarkable people, pioneers, and defining struggles.", color: "from-teal-600/20 to-teal-950/10 border-teal-500/30" },
  { name: "Fantasy", slug: "Fantasy", description: "Mythological worlds, supernatural lore, and imaginative visual storytelling.", color: "from-violet-600/20 to-violet-950/10 border-violet-500/30" },
  { name: "Music", slug: "Music", description: "Stories driven by rhythm, artistic ambition, and unforgettable soundtracks.", color: "from-fuchsia-600/20 to-fuchsia-950/10 border-fuchsia-500/30" },
  { name: "Musical", slug: "Musical", description: "Classic and contemporary cinema where song and dance shape the narrative.", color: "from-rose-600/20 to-rose-950/10 border-rose-500/30" },
  { name: "History", slug: "History", description: "Dramas grounded in documented historical events and social turning points.", color: "from-stone-600/20 to-stone-950/10 border-stone-500/30" },
  { name: "War", slug: "War", description: "Stories of conflict, survival, and the human cost of battle.", color: "from-slate-600/20 to-slate-950/10 border-slate-500/30" },
  { name: "Animation", slug: "Animation", description: "Hand-crafted and digital animated cinema for audiences of all ages.", color: "from-sky-600/20 to-sky-950/10 border-sky-500/30" },
  { name: "Sport", slug: "Sport", description: "Stories of athletic determination, rivalry, and personal triumph.", color: "from-lime-600/20 to-lime-950/10 border-lime-500/30" },
  { name: "Children", slug: "Children", description: "Youth-centered adventures exploring curiosity, resilience, and growing up.", color: "from-green-600/20 to-green-950/10 border-green-500/30" },
  { name: "Friendship", slug: "Friendship", description: "Character-driven tales centered on loyalty, companionship, and shared journeys.", color: "from-yellow-600/20 to-yellow-950/10 border-yellow-600/30" },
  { name: "Suspense", slug: "Suspense", description: "Tension-filled narratives built around hidden motives and unfolding twists.", color: "from-red-700/20 to-red-950/10 border-red-600/30" },
];

export const genres: string[] = genreDetails.map((g) => g.name);
