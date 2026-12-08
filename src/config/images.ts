/**
 * Licensed stock photography (Unsplash License — free for commercial use).
 * Replace these with the gym's own professional photos whenever available;
 * most images are also editable from the admin dashboard.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=2000`;

export const images = {
  hero: u("1605296867304-46d5465a13f1"),
  /** Extra hero carousel slides (the first slide is the admin-editable hero image). */
  heroSlides: [
    { src: u("1550345332-09e3ac987658"), alt: "Athlete focused before a heavy barbell squat", mirror: true, focus: "50%" },
    { src: u("1583454110551-21f2fa2afe61"), alt: "Close-up of a hand gripping a dumbbell on the rack", mirror: false, focus: "45%" },
  ],
  intro: u("1623874514711-0f321325f318"),
  introDetail: u("1596357395217-80de13130e92"),
  whyChoose: u("1597452485669-2c7bb5fef90d"),
  aboutStory: u("1637666062717-1c6bcfa4a4df"),
  aboutHero: u("1571902943202-507ec2618e8f"),
  trialCta: u("1594381898411-846e7d193883"),
  pageHeader: u("1593079831268-3381b0db4a77"),
  membershipHeader: u("1580261450046-d0a30080dc9b"),
  trainersHeader: u("1574680096145-d05b474e2155"),
  contactHeader: u("1558611848-73f7eb4001a1"),
  blogHeader: u("1584735935682-2f2b69dff9d2"),
  nutritionHeader: u("1490645935967-10de6ba17061"),
  nutritionMeal: u("1512621776951-a57141f2eefd"),
  programsHeader: u("1581009146145-b5ef050c2e1e"),
  galleryHeader: u("1534438327276-14e5300c3a48"),
  testimonialsHeader: u("1607962837359-5e7e89f86776"),

  facilities: {
    strength: u("1541534741688-6078c6bfb5c5"),
    cardio: u("1598289431512-b97b0917affc"),
    weights: u("1576678927484-cc907957088c"),
    functional: u("1599058917212-d750089bc07e"),
    personal: u("1554284126-aa88f22d8b74"),
    changing: u("1584622650111-993a426fbf0a"),
  },

  programs: {
    strength: u("1556817411-31ae72fa3ea0"),
    fatLoss: u("1594737625785-a6cbdabd333c"),
    muscle: u("1604480133080-602261a680df"),
    hiit: u("1535743686920-55e4145369b9"),
    functional: u("1620371350502-999e9a7d80a4"),
    mobility: u("1571019613454-1cb2f99b2d8b"),
  },
};

export const unsplash = u;
