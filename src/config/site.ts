import { images } from "./images";
import type { AboutContent, HomeContent } from "@/types";

export const BRAND = "SKY Gym & Fitness Center";

export const mainNav = [
  { label: "About", href: "/about" },
  { label: "Facilities", href: "/facilities" },
  { label: "Membership", href: "/memberships" },
  { label: "Trainers", href: "/trainers" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerExplore = [
  { label: "About Us", href: "/about" },
  { label: "Facilities", href: "/facilities" },
  { label: "Membership Plans", href: "/memberships" },
  { label: "Trainers", href: "/trainers" },
  { label: "Gallery", href: "/gallery" },
  { label: "Testimonials", href: "/testimonials" },
] as const;

export const footerTraining = [
  { label: "Workout Programs", href: "/programs" },
  { label: "Diet & Nutrition", href: "/nutrition" },
  { label: "Blog", href: "/blog" },
  { label: "Free Trial", href: "/book-trial" },
  { label: "Contact Us", href: "/contact" },
] as const;

/** Defaults for admin-editable page content. Values saved in the dashboard override these. */
export const defaultHome: HomeContent = {
  heroEyebrow: "SKY Gym & Fitness Center",
  heroTitle: "BUILD YOUR STRENGTH. DEFINE YOUR FUTURE.",
  heroSubtitle:
    "Transform your body, strengthen your mind, and achieve your fitness goals with expert trainers and world-class facilities.",
  heroImage: images.hero,
  introEyebrow: "Welcome to SKY Gym",
  introTitle: "A training space built for people who are serious about progress.",
  introBody:
    "SKY Gym & Fitness Center brings together a well-equipped training floor, knowledgeable coaches and a supportive community. Whether you are lifting for the first time or chasing a new personal best, we help you train with purpose, structure and confidence.",
  introImage: images.intro,
  missionTitle: "Our mission",
  missionBody:
    "To make quality, results-driven training accessible to everyone — with honest guidance, safe technique and programmes that fit real lives.",
  ctaTitle: "YOUR FITNESS JOURNEY STARTS TODAY.",
  ctaSubtitle:
    "Experience the training floor, meet the coaches and get a feel for SKY Gym before you commit. Tell us when suits you and we will confirm your free trial session.",
};

export const defaultAbout: AboutContent = {
  title: "More than a gym. A place to become stronger.",
  intro:
    "SKY Gym & Fitness Center was created for people who want more than a room full of machines — a focused environment with proper equipment, qualified guidance and a community that keeps you coming back.",
  story:
    "We believe progress comes from consistency, good coaching and an environment that respects your time. That is why every part of SKY Gym — from the layout of the training floor to the way our coaches build programmes — is designed to help members train safely, learn proper technique and see real, sustainable results.",
  storyImage: images.aboutStory,
  mission:
    "To make quality, results-driven training accessible to everyone — with honest guidance, safe technique and programmes that fit real lives.",
  vision:
    "To be the most trusted fitness community in our city: a place where every member feels supported, challenged and proud of their progress.",
  values: [
    { title: "Results through structure", body: "Clear programmes, measured progress and coaching that adapts as you improve." },
    { title: "Safety first", body: "Correct technique, sensible progression and well-maintained equipment in every zone." },
    { title: "Respect for every member", body: "Beginners and athletes train side by side in a welcoming, judgement-free space." },
    { title: "Cleanliness & care", body: "A hygienic, organised environment that is cleaned and maintained throughout the day." },
  ],
};

export const whyChoose = [
  { icon: "UserRound", title: "Expert Personal Trainers", body: "Coaches who assess your starting point, teach correct technique and adjust your plan as you progress." },
  { icon: "Dumbbell", title: "Modern Fitness Equipment", body: "Strength, cardio and functional equipment laid out so you can train efficiently, even at peak hours." },
  { icon: "Activity", title: "Personalised Training", body: "Programmes built around your goal, schedule and experience — not a one-size-fits-all routine." },
  { icon: "Flame", title: "Strength & Conditioning", body: "Structured strength work and conditioning sessions that build power, endurance and resilience." },
  { icon: "Users", title: "Friendly Fitness Community", body: "Train alongside motivated people in a welcoming, judgement-free environment." },
  { icon: "HeartPulse", title: "Clean & Hygienic Environment", body: "Equipment and changing areas are cleaned and maintained throughout the day." },
] as const;

export const programs = [
  {
    slug: "strength",
    icon: "Dumbbell",
    title: "Strength Foundations",
    level: "Beginner – Intermediate",
    duration: "8–12 weeks",
    frequency: "3–4 sessions / week",
    image: images.programs.strength,
    summary: "Master the fundamental lifts — squat, hinge, press and pull — with progressive overload and coached technique.",
    focus: ["Compound lift technique", "Progressive overload", "Core stability", "Injury-resistant movement"],
  },
  {
    slug: "fat-loss",
    icon: "Flame",
    title: "Fat Loss & Conditioning",
    level: "All levels",
    duration: "8–12 weeks",
    frequency: "4–5 sessions / week",
    image: images.programs.fatLoss,
    summary: "A balanced blend of resistance training and conditioning to reduce body fat while keeping lean muscle.",
    focus: ["Metabolic conditioning", "Resistance training", "Daily step targets", "Nutrition habits"],
  },
  {
    slug: "muscle-building",
    icon: "Trophy",
    title: "Muscle Building",
    level: "Intermediate – Advanced",
    duration: "12–16 weeks",
    frequency: "4–6 sessions / week",
    image: images.programs.muscle,
    summary: "Hypertrophy-focused training splits with volume progression, recovery planning and nutrition support.",
    focus: ["Training splits", "Volume & intensity planning", "Mind–muscle connection", "Recovery & sleep"],
  },
  {
    slug: "hiit",
    icon: "Timer",
    title: "HIIT & Endurance",
    level: "Intermediate",
    duration: "6–8 weeks",
    frequency: "3–4 sessions / week",
    image: images.programs.hiit,
    summary: "Short, intense interval sessions using ropes, bikes and bodyweight work to build stamina and heart health.",
    focus: ["Interval training", "Cardiovascular fitness", "Work capacity", "Active recovery"],
  },
  {
    slug: "functional",
    icon: "Activity",
    title: "Functional Fitness",
    level: "All levels",
    duration: "Ongoing",
    frequency: "3 sessions / week",
    image: images.programs.functional,
    summary: "Real-world strength and athleticism through kettlebells, medicine balls, carries and movement drills.",
    focus: ["Mobility & balance", "Explosive power", "Loaded carries", "Everyday strength"],
  },
  {
    slug: "mobility",
    icon: "HeartPulse",
    title: "Mobility & Core",
    level: "All levels",
    duration: "4–8 weeks",
    frequency: "2–3 sessions / week",
    image: images.programs.mobility,
    summary: "Improve flexibility, posture and core control — the perfect complement to any strength programme.",
    focus: ["Joint mobility", "Core control", "Posture", "Recovery sessions"],
  },
] as const;

export const nutritionPrinciples = [
  {
    icon: "Flame",
    title: "Energy balance",
    body: "Your body weight trends with the balance between the energy you eat and the energy you use. We help you find a sustainable target for your goal — never crash diets.",
  },
  {
    icon: "Dumbbell",
    title: "Protein at every meal",
    body: "Adequate protein supports muscle repair and keeps you fuller for longer. Spread it across the day from foods such as eggs, dairy, legumes, paneer, fish and lean meats.",
  },
  {
    icon: "HeartPulse",
    title: "Whole foods first",
    body: "Build meals around vegetables, fruits, whole grains and healthy fats. Supplements can help in specific situations, but they never replace a good diet.",
  },
  {
    icon: "Timer",
    title: "Hydration & timing",
    body: "Drink water consistently through the day and around training. A balanced meal 2–3 hours before a session helps you perform at your best.",
  },
] as const;

export const nutritionGoals = [
  {
    title: "Fat loss",
    points: ["Moderate, sustainable calorie deficit", "High-protein, high-fibre meals", "Plenty of vegetables for volume", "Limit liquid calories and ultra-processed snacks"],
  },
  {
    title: "Muscle gain",
    points: ["Small, controlled calorie surplus", "Protein spread over 3–5 meals", "Carbohydrates around training to fuel performance", "Consistent sleep for recovery"],
  },
  {
    title: "Performance & health",
    points: ["Balanced plate at most meals", "Colourful fruit and vegetables daily", "Hydrate before, during and after training", "Plan meals ahead on busy days"],
  },
] as const;

export const legalUpdated = "1 December 2026";
