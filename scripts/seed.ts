/**
 * Seeds the database with the first admin account and starter content.
 * Safe to re-run: each collection is only seeded when it is empty.
 *
 *   npm run seed
 *
 * Intentionally NOT seeded (must come from the gym): prices, trainers, testimonials,
 * phone / address / email / opening hours. Never fabricate these.
 */
import { config } from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Admin } from "../src/models/Admin";
import { MembershipPlan } from "../src/models/MembershipPlan";
import { Facility } from "../src/models/Facility";
import { Gallery } from "../src/models/Gallery";
import { BlogPost } from "../src/models/BlogPost";
import { SiteSettings } from "../src/models/SiteSettings";
import { images, unsplash } from "../src/config/images";

config({ path: [".env.local", ".env"], quiet: true });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function seedIfEmpty(label: string, model: mongoose.Model<any>, docs: Record<string, unknown>[]) {
  if ((await model.estimatedDocumentCount()) > 0) {
    console.log(`• ${label}: already has data, skipped`);
    return;
  }
  await model.insertMany(docs);
  console.log(`✓ ${label}: ${docs.length} added`);
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (see .env.example)");
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  // Admin
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
    const existing = await Admin.findOne({ email });
    if (existing) console.log(`• Admin ${email}: already exists, skipped`);
    else {
      await Admin.create({ name: process.env.ADMIN_NAME || "Gym Owner", email, passwordHash: await bcrypt.hash(password, 12), role: "owner" });
      console.log(`✓ Admin owner account created: ${email}`);
    }
  } else console.log("• ADMIN_EMAIL / ADMIN_PASSWORD not set — no admin created");

  await SiteSettings.updateOne({ key: "global" }, { $setOnInsert: { key: "global", businessName: "SKY Gym & Fitness Center" } }, { upsert: true });
  console.log("✓ Site settings ready (add contact details in Admin → Settings)");

  // Plans: names, durations and benefits only. Prices stay empty until the gym enters them.
  const core = ["Full access to the gym floor", "Strength, cardio & functional zones", "Changing & shower facilities"];
  await seedIfEmpty("Membership plans", MembershipPlan, [
    { name: "Monthly", duration: "1 month", order: 1, benefits: core, description: "Flexible access — ideal for getting started." },
    { name: "Quarterly", duration: "3 months", order: 2, benefits: [...core, "Build a consistent 12-week routine"], description: "Commit to a full training block." },
    { name: "Half-Yearly", duration: "6 months", order: 3, featured: true, benefits: [...core, "Time to see real, lasting progress"], description: "A strong balance of commitment and flexibility." },
    { name: "Annual", duration: "12 months", order: 4, benefits: [...core, "Best long-term commitment"], description: "A full year to transform your fitness." },
  ]);

  await seedIfEmpty("Facilities", Facility, [
    {
      title: "Strength Training",
      icon: "Dumbbell",
      image: images.facilities.strength,
      order: 1,
      description: "Power racks, barbells and plates for squats, presses and deadlifts — the foundation of real strength.",
      highlights: ["Squat & power racks", "Olympic barbells & plates", "Adjustable benches", "Platform space for compound lifts"],
    },
    {
      title: "Cardio Zone",
      icon: "Bike",
      image: images.facilities.cardio,
      order: 2,
      description: "Build endurance and heart health with a dedicated cardio area for warm-ups, intervals and steady-state work.",
      highlights: ["Exercise bikes", "Interval-friendly layout", "Ideal for warm-ups", "Conditioning sessions"],
    },
    {
      title: "Weight Training",
      icon: "Trophy",
      image: images.facilities.weights,
      order: 3,
      description: "A full range of dumbbells and machines for targeted muscle building and accessory work.",
      highlights: ["Dumbbell racks", "Selectorised machines", "Cable stations", "Isolation & accessory work"],
    },
    {
      title: "Functional Training",
      icon: "Activity",
      image: images.facilities.functional,
      order: 4,
      description: "Open space with ropes, kettlebells and conditioning tools for athletic, full-body training.",
      highlights: ["Battle ropes", "Kettlebells & medicine balls", "Open turf-style area", "Circuit & HIIT sessions"],
    },
    {
      title: "Personal Training",
      icon: "UserRound",
      image: images.facilities.personal,
      order: 5,
      description: "One-to-one coaching with structured programmes, technique correction and progress tracking.",
      highlights: ["Goal-based programming", "Technique coaching", "Progress check-ins", "Accountability & motivation"],
    },
    {
      title: "Changing Facilities",
      icon: "ShowerHead",
      image: images.facilities.changing,
      order: 6,
      description: "Clean, well-maintained changing areas so you can train before work or head out straight after.",
      highlights: ["Changing rooms", "Shower area", "Regular cleaning", "Hygiene-first approach"],
    },
  ]);

  const g = (id: string, title: string, category: string, alt: string, order: number) => ({ image: unsplash(id), title, category, alt, order });
  await seedIfEmpty("Gallery", Gallery, [
    g("1534438327276-14e5300c3a48", "Dumbbell racks", "Gym Floor", "Long rows of dumbbells on racks across a bright gym floor", 1),
    g("1517836357463-d25dfeac3438", "Deadlift set-up", "Strength", "Lifter gripping a loaded barbell before a deadlift", 2),
    g("1598289431512-b97b0917affc", "Cardio bikes", "Cardio", "Row of exercise bikes in a modern cardio area", 3),
    g("1532029837206-abbe2b7620e3", "Overhead press", "Strength", "Athlete pressing a barbell overhead inside a squat rack", 4),
    g("1554284126-aa88f22d8b74", "Coached bench press", "Training", "Trainer spotting a member during a bench press", 5),
    g("1536922246289-88c42f957773", "Box jumps", "Training", "Two athletes performing box jumps together", 6),
    g("1540497077202-7c8a3999166f", "Training floor", "Gym Floor", "Bright gym interior with strength machines and equipment", 7),
    g("1541534741688-6078c6bfb5c5", "Back squat", "Strength", "Athlete setting up for a barbell back squat in a rack", 8),
    g("1518611012118-696072aa579a", "Group workout", "Community", "Group of members doing a floor workout on mats", 9),
    g("1599058917212-d750089bc07e", "Battle ropes", "Training", "Athlete training with battle ropes in a functional area", 10),
    g("1567013127542-490d757e51fc", "Kettlebell training", "Training", "Man training with kettlebells on the gym floor", 11),
    g("1623874514711-0f321325f318", "Industrial-style gym", "Gym Floor", "Spacious industrial-style gym with high ceilings and benches", 12),
    g("1574680178050-55c6a6a96e0a", "Barbell squat", "Strength", "Woman performing a barbell back squat", 13),
    g("1607962837359-5e7e89f86776", "Run club", "Community", "Group of friends running together outdoors", 14),
    g("1594737625785-a6cbdabd333c", "Dumbbell push-ups", "Training", "Man doing push-ups holding dumbbells", 15),
    g("1571902943202-507ec2618e8f", "Machine zone", "Gym Floor", "Gym floor with machines and large windows", 16),
  ]);

  await seedIfEmpty("Blog posts", BlogPost, [
    {
      title: "How to Start Strength Training: A Beginner's Guide",
      slug: "beginners-guide-to-strength-training",
      category: "Training",
      readMinutes: 5,
      coverImage: unsplash("1517963879433-6ad2b056d712"),
      published: true,
      publishedAt: new Date("2026-11-03"),
      excerpt: "New to lifting? Here is how to build a safe, effective routine around a few fundamental movements — and keep progressing week after week.",
      content: `Starting strength training can feel overwhelming, but the fundamentals are simple. Focus on a handful of movement patterns, learn them well and add load gradually.

## Master the basic movement patterns

Almost every effective programme is built around five patterns:

- **Squat** — goblet squats, back squats or leg press
- **Hinge** — Romanian deadlifts, hip thrusts or deadlifts
- **Push** — push-ups, bench press or overhead press
- **Pull** — rows, lat pulldowns or pull-ups
- **Carry** — farmer's walks and suitcase carries

## Start lighter than you think

Choose a weight you can lift for 8–12 controlled reps while keeping good form. Finishing each set with two or three reps "in reserve" lets you practise technique without grinding.

## Progress gradually

When you can complete all your sets at the top of the rep range with good form, increase the weight slightly. Small, consistent increases add up to big results over months.

## Train consistently

Two to three full-body sessions per week is plenty for most beginners. Consistency matters far more than any single workout.

## Ask for coaching

A trainer can check your technique, choose the right exercises for your body and build a plan that progresses safely. Book a free trial and our coaches will help you get started.`,
    },
    {
      title: "Protein Explained: How Much Do You Really Need?",
      slug: "protein-how-much-do-you-need",
      category: "Nutrition",
      readMinutes: 4,
      coverImage: unsplash("1546483875-ad9014c88eba"),
      published: true,
      publishedAt: new Date("2026-11-12"),
      excerpt: "Protein supports muscle repair and keeps you full — but you do not need endless shakes. Here is a practical way to hit your needs with real food.",
      content: `Protein is essential for repairing and building muscle after training, and it helps keep you feeling full between meals.

## A practical target

Many active adults do well with roughly 1.6–2.2 g of protein per kilogram of body weight per day. Needs vary with age, goals and health, so speak to a qualified professional if you have a medical condition.

## Spread it through the day

Rather than one large serving, aim for a portion of protein at each meal. This makes your target easier to reach and supports recovery throughout the day.

## Good everyday sources

- Eggs, milk, curd and paneer
- Lentils, chickpeas, beans and soy
- Fish, chicken and lean meats
- Nuts and seeds as a top-up

## Do you need supplements?

Supplements can be convenient, but they are optional. A balanced diet built around whole foods should always come first.`,
    },
    {
      title: "Recovery Matters: Sleep, Rest Days and Mobility",
      slug: "recovery-sleep-rest-and-mobility",
      category: "Recovery",
      readMinutes: 4,
      coverImage: unsplash("1544367567-0f2fcb009e0b"),
      published: true,
      publishedAt: new Date("2026-11-24"),
      excerpt: "Progress happens between sessions, not just during them. These recovery habits help you train harder, feel better and avoid burnout.",
      content: `Training creates the stimulus for change, but your body adapts while you recover. Ignoring recovery is one of the most common reasons people stall.

## Prioritise sleep

Aim for 7–9 hours of quality sleep. Keep a consistent schedule, limit screens before bed and keep your room cool and dark.

## Plan rest days

Rest days are part of the programme. Light activity such as walking, easy cycling or mobility work helps you feel fresh for your next session.

## Add mobility work

A few minutes of mobility before and after training can improve how you move and feel:

1. Hip openers and deep squat holds
2. Thoracic spine rotations
3. Shoulder circles and band pull-aparts
4. Calf and ankle mobility

## Listen to your body

Persistent fatigue, poor sleep or nagging aches are signs to adjust your training. Talk to your coach — small changes to volume or intensity can make a big difference.`,
    },
  ]);

  await mongoose.disconnect();
  console.log("Done.");
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
