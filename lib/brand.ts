export const BRAND = {
  name: "Chef Temmie",
  creator: "Temitayo Oyebanjo",
  role: "Creator & home-cook coach",
  email: "hello@cheftemmie.com",
  instagram: "https://www.instagram.com/cheftemmie/",
  statement: "Good food, thoughtful planning and a little more joy in every kitchen.",
} as const

/** The mechanics of requesting a plan. Shared by every plan. */
export const REQUEST_STEPS = [
  {
    title: "Request a plan",
    body: "Choose an available plan and tell us your name and email. There is no checkout.",
  },
  {
    title: "Verify your email",
    body: "We send a one-time code, so access stays linked to you and nobody else.",
  },
  {
    title: "Open your library",
    body: "Your plans live together in one library you can open on any device.",
  },
]

export const ACCESS_STEPS = [
  { title: "Enter your email", body: "Use the address attached to your request." },
  { title: "Use your code", body: "A six-digit code arrives by email and lasts ten minutes." },
  { title: "Open your library", body: "Your plans are waiting, whenever you need them." },
]

/** Questions about requesting and access — true for every plan. */
export const SHARED_FAQS = [
  {
    q: "How do I get access after requesting?",
    a: "We email a confirmation. Visit My plans, enter the same address and use the one-time code we send to open your library.",
  },
  {
    q: "Is there a payment step?",
    a: "No. There is no cart or checkout on this site. A plan is requested with your name and email, then verified.",
  },
  {
    q: "Can I request more than one plan?",
    a: "Yes. Each plan is requested and granted separately, so request the ones you would like and they will appear together in your library.",
  },
  {
    q: "Can I open a plan on more than one device?",
    a: "Yes. Access is tied to your email rather than a device, so you can verify and open your plans anywhere.",
  },
  {
    q: "What if I do not receive the email?",
    a: "Check your spam folder, then return to My plans and request a fresh access code for the same address.",
  },
]

/** Brand-level value statements, not per-product claims. */
export const BRAND_BENEFITS = [
  {
    index: "01",
    title: "A plan for the week",
    body: "Sit down once, decide what you are cooking, and stop making that decision at the end of a long day.",
  },
  {
    index: "02",
    title: "A smarter shop",
    body: "Know what you are buying before you leave the house, so fewer ingredients go missing or to waste.",
  },
  {
    index: "03",
    title: "Food you can afford",
    body: "Everyday cooking built around budget-friendly ingredients rather than expensive one-offs.",
  },
  {
    index: "04",
    title: "Less time guessing",
    body: "Clear guidance in the kitchen, so cooking becomes a habit rather than a daily negotiation.",
  },
]

/** Existing, genuine customer feedback shown on the current site. */
export const REVIEWS = [
  {
    name: "Amara O.",
    text: "I genuinely stopped wasting money on random takeout. The weekly structure makes grocery shopping so simple.",
    rating: 5,
  },
  {
    name: "Daniel K.",
    text: "As a first-year student this was a lifesaver. The recipes are cheap but actually taste good.",
    rating: 5,
  },
  {
    name: "Priya S.",
    text: "Clear, no fluff, and easy to follow. I cook more at home now and feel way better.",
    rating: 4,
  },
]

export const RATING = { score: 4.7, count: 34 }
