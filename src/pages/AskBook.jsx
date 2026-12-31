import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
	AutoAwesome,
	BookmarkAddOutlined,
	CompareArrows,
	MenuBookOutlined,
	RouteOutlined,
	Send,
	ShoppingCart,
} from "@mui/icons-material";
import { BookCard } from "components/BookCard";
import { useAuth } from "contexts/auth";
import { useCart } from "contexts/cart";
import { compareBooks, exploreAnyBook, getReadingRoadmap, requestBook } from "services/ai";
import { postToCart } from "services/user";
import { formatPrice } from "utils/format";
import { getSellingPrice } from "utils/cart";
import { useBookActions, useDocumentTitle, useToast } from "hooks";
import { Badge, Button, Skeleton } from "components/ui";

const SPOILER_OPTIONS = [
	{ value: "none", label: "No Spoilers" },
	{ value: "mild", label: "Mild" },
	{ value: "full", label: "Full" },
];

const EXAMPLE_BOOKS = [
	"Project Hail Mary",
	"Dune",
	"The Martian",
	"Atomic Habits",
	"The Midnight Library",
];

const StoreBuyCard = ({ book }) => {
	const { inCart, busy, addToCart } = useBookActions(book, `/products/${book?._id}`);
	if (!book) return null;
	const sellingPrice = getSellingPrice(book.originalPrice, book.discountPercent);
	return (
		<div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center">
			<Link
				to={`/products/${book._id}`}
				className="h-28 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-100 shadow-soft"
			>
				<img src={book.coverImg} alt={book.title} className="h-full w-full object-cover" />
			</Link>
			<div className="min-w-0 flex-1">
				<span className="inline-block rounded-full bg-success px-2.5 py-0.5 text-2xs font-semibold text-white">
					Available in Our Store
				</span>
				<Link
					to={`/products/${book._id}`}
					className="mt-1.5 block text-base font-semibold text-surface-900 hover:underline"
				>
					{book.title}
				</Link>
				<p className="text-xs text-surface-600">{book.author}</p>
				<div className="mt-1.5 flex items-baseline gap-2">
					<span className="text-base font-semibold text-surface-900">
						{formatPrice(sellingPrice)}
					</span>
					{book.discountPercent > 0 && (
						<span className="text-xs text-surface-400 line-through">
							{formatPrice(book.originalPrice)}
						</span>
					)}
				</div>
			</div>
			<div className="flex shrink-0 gap-2">
				<Button variant={inCart ? "secondary" : "primary"} size="sm" disabled={busy} onClick={addToCart}>
					<ShoppingCart style={{ fontSize: 16 }} className="mr-1.5" />
					{inCart ? "Go to Cart" : busy ? "Adding..." : "Add to Cart"}
				</Button>
				<Button as={Link} to={`/products/${book._id}`} variant="outline" size="sm">
					View
				</Button>
			</div>
		</div>
	);
};

const AskBook = () => {
	const [searchParams] = useSearchParams();
	const { authState: { isAuth, token, user } } = useAuth();
	const { cartDispatch } = useCart();
	const { showToast } = useToast();
	const { setDocumentTitle } = useDocumentTitle();

	const [activeTab, setActiveTab] = useState("explore");

	// Tab 1: Ask About Any Book
	const [bookTitle, setBookTitle] = useState(searchParams.get("book") || "");
	const [author, setAuthor] = useState(searchParams.get("author") || "");
	const [question, setQuestion] = useState("");
	const [spoilerLevel, setSpoilerLevel] = useState("none");
	const [explorerLoading, setExplorerLoading] = useState(false);
	const [explorerResult, setExplorerResult] = useState(null);
	const [history, setHistory] = useState([]);
	const [followUp, setFollowUp] = useState("");
	const [requesting, setRequesting] = useState(false);
	const [requested, setRequested] = useState(false);

	// Tab 2: Compare 2 Books
	const [bookA, setBookA] = useState("");
	const [bookB, setBookB] = useState("");
	const [compareLoading, setCompareLoading] = useState(false);
	const [compareResult, setCompareResult] = useState(null);

	// Tab 3: Reading Roadmap
	const [goal, setGoal] = useState("");
	const [roadmapLoading, setRoadmapLoading] = useState(false);
	const [roadmapResult, setRoadmapResult] = useState(null);

	useEffect(() => {
		setDocumentTitle("Booknook | AI Book Explorer");
	}, [setDocumentTitle]);

	// Auto-load when navigated from a Product Page via ?book=...
	useEffect(() => {
		const initialBook = searchParams.get("book");
		const initialAuthor = searchParams.get("author") || "";
		if (initialBook) {
			setBookTitle(initialBook);
			setAuthor(initialAuthor);
			runExplore({ title: initialBook, authorName: initialAuthor, q: "", resetHistory: true });
		}
	}, [searchParams]);

	const runExplore = async ({ title, authorName = "", q = "", level = spoilerLevel, resetHistory = false }) => {
		const finalTitle = (title ?? bookTitle).trim();
		if (!finalTitle) return;
		setExplorerLoading(true);
		setRequested(false);
		const prevHistory = resetHistory ? [] : history;
		try {
			const { data } = await exploreAnyBook({
				bookTitle: finalTitle,
				author: authorName.trim(),
				question: q.trim(),
				spoilerLevel: level,
				history: prevHistory,
			});
			setExplorerResult(data);
			if (q.trim()) {
				setHistory([
					...prevHistory,
					{ role: "user", content: q.trim() },
					{
						role: "assistant",
						content: data?.dossier?.answer || data?.dossier?.overview || "",
					},
				]);
			} else if (resetHistory) {
				setHistory([]);
			}
			setFollowUp("");
		} catch (err) {
			showToast(err?.response?.data?.message || "Could not explore this book.", "error");
		} finally {
			setExplorerLoading(false);
		}
	};

	const handleRequestBook = async () => {
		if (!explorerResult?.dossier?.title || requesting || requested) return;
		setRequesting(true);
		try {
			const { data } = await requestBook({
				title: explorerResult.dossier.title,
				author: explorerResult.dossier.author,
				email: user?.email || "",
			});
			setRequested(true);
			showToast(data.message || "Book request logged!", "success");
		} catch {
			showToast("Could not save book request.", "error");
		} finally {
			setRequesting(false);
		}
	};

	const handleCompare = async (e) => {
		e.preventDefault();
		if (!bookA.trim() || !bookB.trim()) return;
		setCompareLoading(true);
		try {
			const { data } = await compareBooks(bookA.trim(), bookB.trim());
			setCompareResult(data);
		} catch (err) {
			showToast(err?.response?.data?.message || "Could not compare books.", "error");
		} finally {
			setCompareLoading(false);
		}
	};

	const handleRoadmap = async (e) => {
		e.preventDefault();
		if (!goal.trim()) return;
		setRoadmapLoading(true);
		try {
			const { data } = await getReadingRoadmap(goal.trim());
			setRoadmapResult(data);
		} catch (err) {
			showToast(err?.response?.data?.message || "Could not generate roadmap.", "error");
		} finally {
			setRoadmapLoading(false);
		}
	};

	const handleQuickAdd = async (book) => {
		if (!isAuth) {
			showToast("Please log in to add items to cart.", "error");
			return;
		}
		try {
			const { data: { cart } } = await postToCart(book, token);
			cartDispatch({
				type: "SET_CART_ITEMS",
				payload: { cartItems: cart, error: null, loading: false },
			});
			showToast(`Added "${book.title}" to cart`, "success");
		} catch {
			showToast("Could not add to cart.", "error");
		}
	};

	const dossier = explorerResult?.dossier;

	return (
		<main className="main-content page-section">
			<div className="page-container mx-auto max-w-5xl">
				<div className="mb-8 text-center animate-fade-in-up">
					<span className="inline-flex items-center gap-1.5 rounded-full bg-surface-900 px-3.5 py-1 text-xs font-medium text-white">
						<AutoAwesome style={{ fontSize: 14 }} />
						Booknook AI Studio
					</span>
					<h1 className="mt-4 text-2xl font-bold tracking-tight text-surface-900 sm:text-3xl">
						Ask about any book in the world
					</h1>
					<p className="mx-auto mt-2 max-w-xl text-sm text-surface-600">
						Explore books whether or not we stock them, compare two titles side-by-side, or generate a step-by-step reading roadmap.
					</p>
				</div>

				{/* Mode Tabs */}
				<div className="mb-6 flex flex-wrap justify-center gap-2">
					{[
						{ id: "explore", label: "Explore Any Book", icon: MenuBookOutlined },
						{ id: "compare", label: "Compare 2 Books", icon: CompareArrows },
						{ id: "roadmap", label: "Reading Roadmap", icon: RouteOutlined },
					].map(({ id, label, icon: Icon }) => (
						<button
							key={id}
							type="button"
							onClick={() => setActiveTab(id)}
							className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
								activeTab === id
									? "bg-surface-900 text-white shadow-soft"
									: "border border-surface-200 bg-white text-surface-700 hover:bg-surface-50"
							}`}
						>
							<Icon style={{ fontSize: 17 }} />
							{label}
						</button>
					))}
				</div>

				{/* TAB 1: EXPLORE ANY BOOK */}
				{activeTab === "explore" && (
					<div className="space-y-6 animate-fade-in">
						<form
							onSubmit={(e) => {
								e.preventDefault();
								runExplore({ title: bookTitle, authorName: author, q: question, resetHistory: true });
							}}
							className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card"
						>
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
								<input
									type="text"
									required
									value={bookTitle}
									onChange={(e) => setBookTitle(e.target.value)}
									placeholder="Book title (e.g., Project Hail Mary)"
									className="rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm text-surface-900 focus:border-surface-400 focus:outline-none sm:col-span-2"
								/>
								<input
									type="text"
									value={author}
									onChange={(e) => setAuthor(e.target.value)}
									placeholder="Author (optional)"
									className="rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm text-surface-900 focus:border-surface-400 focus:outline-none"
								/>
							</div>
							<input
								type="text"
								value={question}
								onChange={(e) => setQuestion(e.target.value)}
								placeholder="Optional question (e.g., Is this good for beginners?)"
								className="mt-3 w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm text-surface-900 focus:border-surface-400 focus:outline-none"
							/>

							<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
								<div className="flex items-center gap-1.5">
									<span className="mr-1 text-xs font-medium text-surface-500">Spoilers:</span>
									{SPOILER_OPTIONS.map((opt) => (
										<button
											key={opt.value}
											type="button"
											onClick={() => setSpoilerLevel(opt.value)}
											className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
												spoilerLevel === opt.value
													? "bg-surface-900 text-white"
													: "bg-surface-100 text-surface-600 hover:bg-surface-200"
											}`}
										>
											{opt.label}
										</button>
									))}
								</div>
								<Button type="submit" disabled={explorerLoading || !bookTitle.trim()}>
									<AutoAwesome style={{ fontSize: 16 }} className="mr-1.5" />
									{explorerLoading ? "Exploring..." : "Explore Book"}
								</Button>
							</div>

							{!explorerResult && !explorerLoading && (
								<div className="mt-4 flex flex-wrap items-center gap-2 border-t border-surface-100 pt-4">
									<span className="text-xs text-surface-500">Try:</span>
									{EXAMPLE_BOOKS.map((sample) => (
										<button
											key={sample}
											type="button"
											onClick={() => {
												setBookTitle(sample);
												setAuthor("");
												runExplore({ title: sample, authorName: "", q: "", resetHistory: true });
											}}
											className="rounded-full border border-surface-200 bg-surface-50 px-3 py-1 text-xs text-surface-700 hover:border-surface-400 hover:bg-surface-100"
										>
											{sample}
										</button>
									))}
								</div>
							)}
						</form>

						{explorerLoading && (
							<div className="space-y-4 rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
								<Skeleton className="h-7 w-1/2" />
								<Skeleton className="h-4 w-1/3" />
								<Skeleton className="h-20 w-full" />
								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
									<Skeleton className="h-24 w-full" />
									<Skeleton className="h-24 w-full" />
								</div>
							</div>
						)}

						{!explorerLoading && dossier && (
							<div className="space-y-6 animate-fade-in-up">
								{explorerResult.inStore ? (
									<StoreBuyCard book={explorerResult.storeBook} />
								) : (
									<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-surface-200 bg-surface-50 p-4">
										<div>
											<p className="text-sm font-semibold text-surface-900">
												Not currently in Booknook&apos;s catalog
											</p>
											<p className="text-xs text-surface-600">
												We still generated a full guide below—plus similar books you can buy today.
											</p>
										</div>
										<Button
											variant={requested ? "secondary" : "primary"}
											size="sm"
											disabled={requesting || requested}
											onClick={handleRequestBook}
										>
											<BookmarkAddOutlined style={{ fontSize: 16 }} className="mr-1.5" />
											{requested ? "Requested" : requesting ? "Saving..." : "Request This Book"}
										</Button>
									</div>
								)}

								{/* Book Dossier */}
								<section className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div>
											<h2 className="text-xl font-bold text-surface-900 sm:text-2xl">
												{dossier.title}
											</h2>
											<p className="mt-0.5 text-sm text-surface-500">
												{dossier.author}
												{dossier.publishedYear ? ` · ${dossier.publishedYear}` : ""}
											</p>
										</div>
										<div className="flex flex-wrap gap-1.5">
											<Badge variant="default">Pacing: {dossier.pacing}</Badge>
											<Badge variant="default">Read: {dossier.difficulty}</Badge>
											{explorerResult.cached && <Badge variant="success">Cached</Badge>}
										</div>
									</div>

									<p className="mt-4 text-sm leading-relaxed text-surface-700">
										{dossier.overview}
									</p>

									{dossier.answer && (
										<div className="mt-4 rounded-xl border border-accent-200 bg-accent-50 p-4 text-sm text-surface-800">
											<p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent-700">
												Direct Answer
											</p>
											<p className="leading-relaxed">{dossier.answer}</p>
										</div>
									)}

									<div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
										{dossier.strengths?.length > 0 && (
											<div className="rounded-xl bg-surface-50 p-4">
												<h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-700">
													Why Readers Love It
												</h3>
												<ul className="list-inside list-disc space-y-1 text-sm text-surface-600">
													{dossier.strengths.map((s) => (
														<li key={s}>{s}</li>
													))}
												</ul>
											</div>
										)}
										{dossier.watchOuts?.length > 0 && (
											<div className="rounded-xl bg-surface-50 p-4">
												<h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-700">
													Good to Know
												</h3>
												<ul className="list-inside list-disc space-y-1 text-sm text-surface-600">
													{dossier.watchOuts.map((w) => (
														<li key={w}>{w}</li>
													))}
												</ul>
											</div>
										)}
									</div>

									{dossier.keyThemes?.length > 0 && (
										<div className="mt-4 flex flex-wrap gap-1.5">
											{dossier.keyThemes.map((t) => (
												<Badge key={t} variant="default">{t}</Badge>
											))}
										</div>
									)}

									{/* Follow-up Q&A */}
									<div className="mt-6 border-t border-surface-100 pt-5">
										<p className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-500">
											Ask a follow-up question
										</p>
										{dossier.suggestedQuestions?.length > 0 && (
											<div className="mb-3 flex flex-wrap gap-2">
												{dossier.suggestedQuestions.map((sq) => (
													<button
														key={sq}
														type="button"
														onClick={() => runExplore({ title: dossier.title, authorName: dossier.author, q: sq })}
														className="rounded-full border border-surface-200 bg-surface-50 px-3 py-1 text-xs text-surface-700 hover:border-surface-400 hover:bg-surface-100"
													>
														{sq}
													</button>
												))}
											</div>
										)}
										<form
											onSubmit={(e) => {
												e.preventDefault();
												if (followUp.trim()) {
													runExplore({ title: dossier.title, authorName: dossier.author, q: followUp });
												}
											}}
											className="flex gap-2"
										>
											<input
												type="text"
												value={followUp}
												onChange={(e) => setFollowUp(e.target.value)}
												placeholder={`Ask anything about "${dossier.title}"...`}
												className="min-w-0 flex-1 rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm text-surface-900 focus:border-surface-400 focus:outline-none"
											/>
											<Button type="submit" className="shrink-0" disabled={explorerLoading || !followUp.trim()}>
												<Send fontSize="small" />
											</Button>
										</form>
									</div>
								</section>

								{/* Similar Books in Our Store */}
								{explorerResult.similarInStore?.length > 0 && (
									<section>
										<h3 className="mb-4 text-lg font-semibold text-surface-900">
											{explorerResult.inStore
												? "More Like This in Our Store"
												: "Similar Books You Can Buy Today"}
										</h3>
										<div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
											{explorerResult.similarInStore.map((b) => (
												<BookCard key={b._id} book={b} variant="compact" />
											))}
										</div>
									</section>
								)}
							</div>
						)}
					</div>
				)}

				{/* TAB 2: COMPARE 2 BOOKS */}
				{activeTab === "compare" && (
					<div className="space-y-6 animate-fade-in">
						<form
							onSubmit={handleCompare}
							className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card"
						>
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<input
									type="text"
									required
									value={bookA}
									onChange={(e) => setBookA(e.target.value)}
									placeholder="First book (e.g., Atomic Habits)"
									className="rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm focus:border-surface-400 focus:outline-none"
								/>
								<input
									type="text"
									required
									value={bookB}
									onChange={(e) => setBookB(e.target.value)}
									placeholder="Second book (e.g., Deep Work)"
									className="rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm focus:border-surface-400 focus:outline-none"
								/>
							</div>
							<div className="mt-4 flex justify-end">
								<Button type="submit" disabled={compareLoading}>
									<CompareArrows style={{ fontSize: 17 }} className="mr-1.5" />
									{compareLoading ? "Comparing..." : "Compare Books"}
								</Button>
							</div>
						</form>

						{compareLoading && <Skeleton className="h-64 w-full rounded-2xl" />}

						{!compareLoading && compareResult?.comparison && (
							<div className="space-y-5 animate-fade-in-up">
								<p className="rounded-2xl bg-surface-50 p-4 text-sm text-surface-700">
									{compareResult.comparison.summary}
								</p>
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									{["bookA", "bookB"].map((key) => {
										const info = compareResult.comparison[key];
										const match = compareResult.storeMatches?.[key];
										const pickReason =
											key === "bookA"
												? compareResult.comparison.pickAIf
												: compareResult.comparison.pickBIf;
										return (
											<div
												key={key}
												className="flex flex-col rounded-2xl border border-surface-200 bg-white p-5 shadow-card"
											>
												<h3 className="text-lg font-bold text-surface-900">{info.title}</h3>
												<p className="text-xs text-surface-500">{info.author}</p>
												<dl className="mt-4 space-y-2 text-sm text-surface-600">
													<div><strong className="text-surface-800">Tone:</strong> {info.tone}</div>
													<div><strong className="text-surface-800">Pacing:</strong> {info.pacing}</div>
													<div><strong className="text-surface-800">Depth:</strong> {info.depth}</div>
													<div><strong className="text-surface-800">Best for:</strong> {info.bestFor}</div>
													<div><strong className="text-surface-800">Takeaway:</strong> {info.keyTakeaway}</div>
												</dl>
												<p className="mt-4 rounded-xl bg-surface-50 p-3 text-xs text-surface-700">
													<strong>Pick this if:</strong> {pickReason}
												</p>
												{match && (
													<div className="mt-4 flex items-center justify-between gap-2 border-t border-surface-100 pt-3">
														<span className="text-sm font-semibold text-surface-900">
															{formatPrice(match.discountPrice)}
														</span>
														<Button as={Link} to={`/products/${match._id}`} size="sm">
															Buy in Store
														</Button>
													</div>
												)}
											</div>
										);
									})}
								</div>
								<div className="rounded-2xl border border-surface-200 bg-white p-4 text-sm text-surface-800 shadow-card">
									<strong>Verdict:</strong> {compareResult.comparison.verdict}
								</div>
							</div>
						)}
					</div>
				)}

				{/* TAB 3: READING ROADMAP */}
				{activeTab === "roadmap" && (
					<div className="space-y-6 animate-fade-in">
						<form
							onSubmit={handleRoadmap}
							className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card"
						>
							<input
								type="text"
								required
								value={goal}
								onChange={(e) => setGoal(e.target.value)}
								placeholder="What's your reading goal? (e.g., Learn personal finance from scratch)"
								className="w-full rounded-xl border border-surface-200 bg-surface-50 px-4 py-2.5 text-sm focus:border-surface-400 focus:outline-none"
							/>
							<div className="mt-4 flex justify-end">
								<Button type="submit" disabled={roadmapLoading}>
									<RouteOutlined style={{ fontSize: 17 }} className="mr-1.5" />
									{roadmapLoading ? "Building plan..." : "Generate Roadmap"}
								</Button>
							</div>
						</form>

						{roadmapLoading && <Skeleton className="h-64 w-full rounded-2xl" />}

						{!roadmapLoading && roadmapResult?.roadmap && (
							<div className="space-y-4 animate-fade-in-up">
								<div className="rounded-2xl bg-surface-900 p-5 text-white">
									<h2 className="text-lg font-bold">{roadmapResult.roadmap.title}</h2>
									<p className="mt-1 text-sm text-surface-300">
										{roadmapResult.roadmap.intro}
									</p>
								</div>
								<div className="space-y-3">
									{roadmapResult.roadmap.steps.map((step) => (
										<div
											key={step.step}
											className="flex flex-col gap-3 rounded-2xl border border-surface-200 bg-white p-4 shadow-card sm:flex-row sm:items-center"
										>
											<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-900 text-sm font-bold text-white">
												{step.step}
											</div>
											<div className="min-w-0 flex-1">
												<h3 className="font-semibold text-surface-900">
													{step.title}
													{step.author && (
														<span className="ml-1.5 text-xs font-normal text-surface-500">
															by {step.author}
														</span>
													)}
												</h3>
												<p className="mt-0.5 text-sm text-surface-600">{step.why}</p>
											</div>
											{step.storeBook ? (
												<div className="flex shrink-0 items-center gap-2">
													<span className="text-sm font-semibold text-surface-900">
														{formatPrice(step.storeBook.discountPrice)}
													</span>
													<Button size="sm" onClick={() => handleQuickAdd(step.storeBook)}>
														Add
													</Button>
												</div>
											) : (
												<Badge variant="default">External pick</Badge>
											)}
										</div>
									))}
								</div>
							</div>
						)}
					</div>
				)}
			</div>
		</main>
	);
};

export { AskBook };
