// The facts about the school, in ONE place.
// Edit them here and every page that imports this file updates.
//
// TODO: confirm each value with the school administration before launch.
export const siteConfig = {
  name: "Guruguru Christian School",
  village: "Guruguru Village",
  county: "Kilifi County",
  country: "Kenya",

  established: 2018, // CONFIRM: the old Home page said 2014, the About page said 2018
  learners: "500+", // CONFIRM: current number of learners enrolled
  levels: "PP1 to Grade 9",

  logo: "/Guruguru7.jpeg", // the logo file in client/public/

  // Add the school's real page addresses here. Icons only appear for links that are filled in.
  social: { facebook: "", instagram: "", twitter: "" },

  email: "info@guruguru.school", // CONFIRM this mailbox exists
  phone: "+254 721286531",
  phoneLink: "+254721286531", // same number with no spaces, for tel: links
};

export const fullAddress = `${siteConfig.village}, ${siteConfig.county}, ${siteConfig.country}`;
