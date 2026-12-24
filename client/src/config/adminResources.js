// Describes everything the admin area can manage. To add a new kind of content,
// add an entry here: the list, add/edit form and delete button come for free.
//
//   path      the API address
//   noun      what one item is called ("program")
//   editable  false = visitor submissions: can be read and deleted, not edited
//   fields    the add/edit form (name must match the API field)
//   columns   what each card shows; the FIRST column is the card's title
import { nowInput, todayInput } from "@/src/utils/format";

export const RESOURCES = {
  school: {
    label: "School details",
    description: "The basic facts about the school.",
    path: "/schools",
    noun: "school record",
    editable: true,
    maxItems: 1,
    fields: [
      { name: "name", label: "School name", required: true, maxLength: 100 },
      { name: "address", label: "Address", required: true, maxLength: 200 },
      { name: "established_year", label: "Year established", type: "number", required: true, min: 1800, step: "1" },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "address", label: "Address" },
      { key: "established_year", label: "Established" },
      { key: "description", label: "Description", long: true },
    ],
  },

  programs: {
    label: "Programs",
    description: "The programs shown on the Home and What We Do pages.",
    path: "/programs",
    noun: "program",
    editable: true,
    fields: [
      { name: "name", label: "Program name", required: true, maxLength: 100 },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      { name: "image_url", label: "Image address (optional)", maxLength: 255 },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "description", label: "Description", long: true },
    ],
  },

  impact: {
    label: "Impact figures",
    description: "The numbers shown on the Impact page and the Home page.",
    path: "/impact",
    noun: "figure",
    editable: true,
    fields: [
      { name: "description", label: "Label shown on the website", required: true, maxLength: 255,
        help: 'For example "Students supported".' },
      { name: "metric", label: "Key", required: true, maxLength: 100,
        help: "A short name with no spaces, such as monthly_meals. The website finds figures by this key, so do not change the key of an existing figure." },
      { name: "value", label: "Number", type: "number", required: true, step: "any" },
      { name: "unit", label: "Shown after the number (optional)", maxLength: 20,
        help: 'For example "+" gives 1,000+ and "%" gives 90%.' },
      { name: "date", label: "As of", type: "datetime-local", required: true, defaultValue: nowInput },
    ],
    columns: [
      { key: "description", label: "Label" },
      { key: "value", label: "Number", render: (i) => `${Number(i.value).toLocaleString("en-KE")}${i.unit || ""}` },
      { key: "metric", label: "Key" },
      { key: "date", label: "As of", format: "wallclock" },
    ],
  },

  gallery: {
    label: "Gallery photos",
    description: "Photos shown in the Gallery. Newest first.",
    path: "/gallery",
    noun: "photo",
    editable: true,
    fields: [
      { name: "url", label: "Photo address", required: true, maxLength: 255,
        help: "Put the photo file in client/public/gallery/ and enter /gallery/filename.jpg, or paste the address of an image hosted elsewhere." },
      { name: "name", label: "Short name", required: true, maxLength: 100 },
      { name: "caption", label: "Caption (optional)", type: "textarea", rows: 2,
        help: "Please do not use a child's full name." },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "caption", label: "Caption" },
      { key: "url", label: "Address" },
    ],
  },

  testimonials: {
    label: "Testimonials",
    description: "Stories from the community. Only add words the person has agreed to share.",
    path: "/testimonials",
    noun: "testimonial",
    editable: true,
    fields: [
      { name: "author", label: "Name and role", required: true, maxLength: 100, help: 'For example "Jane, Parent".' },
      { name: "content", label: "What they said", type: "textarea", required: true, rows: 4 },
      { name: "date", label: "Date", type: "date", required: true, defaultValue: todayInput },
    ],
    columns: [
      { key: "author", label: "From" },
      { key: "content", label: "Words", long: true },
      { key: "date", label: "Date", format: "date" },
    ],
  },

  messages: {
    label: "Messages",
    description: "Messages sent through the Contact page. Newest first.",
    path: "/contact",
    noun: "message",
    editable: false,
    columns: [
      { key: "name", label: "From" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "subject", label: "Subject" },
      { key: "message", label: "Message", long: true },
      { key: "created_at", label: "Received", format: "received" },
    ],
  },

  volunteers: {
    label: "Volunteers",
    description: "People who offered to volunteer. Newest first.",
    path: "/volunteers",
    noun: "volunteer application",
    editable: false,
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "availability", label: "Available" },
      { key: "skills", label: "Skills", long: true },
      { key: "notes", label: "Notes", long: true },
    ],
  },

  partnerships: {
    label: "Partnership enquiries",
    description: "Organisations that asked to partner with the school. Newest first.",
    path: "/partnerships",
    noun: "enquiry",
    editable: false,
    columns: [
      { key: "org_name", label: "Organisation" },
      { key: "contact_email", label: "Email" },
      { key: "message", label: "Message", long: true },
      { key: "created_at", label: "Received", format: "received" },
    ],
  },

  donations: {
    label: "Donation pledges",
    description: "Pledges made on the Donate page. These are promises to give, not payments received.",
    path: "/donations",
    noun: "pledge",
    editable: false,
    columns: [
      { key: "donor_name", label: "Donor" },
      { key: "donor_email", label: "Email" },
      { key: "amount", label: "Amount", format: "money" },
      { key: "type", label: "Type" },
      { key: "date", label: "Pledged", format: "received" },
    ],
  },
};

// How the side menu is grouped
export const GROUPS = [
  { title: "Website content", keys: ["school", "programs", "impact", "gallery", "testimonials"] },
  { title: "From visitors", keys: ["messages", "volunteers", "partnerships", "donations"] },
];
