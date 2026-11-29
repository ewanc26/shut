<svelte:head>
	<title>Terms and moderation · shut</title>
	<meta
		name="description"
		content="The terms for using the shut labeller, how labels are made and removed, and how to contact the operator."
	/>
</svelte:head>

<main id="main-content" class="wrap py-16">
	<h1>Terms and moderation</h1>
	<p class="mt-5 max-w-[40rem] text-xl">
		shut is a free, open source labeller for Bluesky. These terms say what it does, what it does not
		do, and how to reach the person who runs it.
	</p>

	<section class="mt-12 max-w-[44rem]">
		<h2 class="mb-3 text-2xl!">Using the labeller</h2>
		<p>
			Subscribing to <a href="https://bsky.app/profile/shut.croft.click">@shut.croft.click</a> is your
			choice, and you can unsubscribe at any time. Subscribers see posts and profiles with the incel language
			labels hidden, shown as a warning, or shown as normal, depending on their settings. The labeller
			cannot hide anything for people who have not subscribed to it.
		</p>
		<p class="mt-3">
			By subscribing you agree that Bluesky’s own terms and community guidelines still apply to
			everything on the network. The labeller adds labels; it does not remove posts, suspend
			accounts or act on Bluesky’s behalf.
		</p>
		<p class="mt-3">
			The software is provided as is, without warranty, under the
			<a href="https://github.com/ewanc26/shut/blob/main/LICENSE">MIT licence</a>. Anyone may run
			their own labeller from the source code, under those terms.
		</p>
	</section>

	<section class="mt-12 max-w-[44rem]">
		<h2 class="mb-3 text-2xl!">What gets labelled, and how</h2>
		<p>
			Labels are applied automatically by matching words in public posts and profiles, using the
			word list in the source code. Matching is on words, not meaning. A label does not say that an
			author is an incel or holds any view. Quoting or criticising a term can be labelled too.
		</p>
		<p class="mt-3">
			The incel influenced language labels are broad and often wrong. They are off by default.
		</p>
		<p class="mt-3">
			A label is removed when the labelled post or profile is edited so it no longer matches, or is
			deleted. Labels can also be withdrawn by hand when they are wrong. The labeller does not label
			posts from before it started, and it does not read text inside images or videos.
		</p>
	</section>

	<section class="mt-12 max-w-[44rem]">
		<h2 class="mb-3 text-2xl!">Reports, appeals and contact</h2>
		<p>
			The labeller has no in-app reporting or appeals. To report a wrong label, ask for a label to
			be reviewed or withdrawn, or raise any other concern, open an issue on
			<a href="https://github.com/ewanc26/shut/issues">GitHub</a>. Please do not include the text of
			anyone else’s post in a public issue; describe the post’s address or the rule that matched.
		</p>
		<p class="mt-3">
			Reports about Bluesky accounts or content in general should go to
			<a href="https://bsky.app/support">Bluesky’s support</a>.
		</p>
	</section>

	<section class="mt-12 max-w-[44rem]">
		<h2 class="mb-3 text-2xl!">Data</h2>
		<p>
			The labeller stores the labels it makes, the list of accounts whose profiles it has checked
			and its place in the stream. It does not store post or profile text. The privacy notes on the
			<a href="/">front page</a> say more.
		</p>
	</section>

	<p class="mt-12 text-base">
		Changes to these terms are made in the public repository and dated there.
	</p>
</main>
