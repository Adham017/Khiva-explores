/*
 * SITE CONFIG — edit this file to fill in your team details.
 * Only change the text between the quotes "...".
 * After editing, reload the page (if the old version shows, see README: "Updating the site").
 */
window.SITE_CONFIG = {
  // Link to your Google Form survey (starts with https://forms.gle/ or https://docs.google.com/forms/)
  googleFormLink: "https://docs.google.com/forms/d/e/1FAIpQLSfpOZ_GEe27O2A0hrdYnCSICXWmkknYEhlFAWxegS79tN2bEg/viewform?usp=header",

  // Team information
  teamName: "Khiva Explorers",
  group: "1",
  problemNumber: 1,

  // Your problem in 1 sentence (shown on the Home section)
  problemSentence: "Tourists in Ichan Kala cannot find information about the monuments in their own language, and many have no mobile internet.",

  // Team members: name, role, and what each student made
  members: [
    { name: "O'ktamboyeva Ruxshona", role: "Designer", made: "Planned the poster and the look of the info stands." },
    { name: "Ahmedov Xursandbek", role: "Form",     made: "Wrote the survey questions in Google Forms and shared the form." },
    { name: "Ulugbekov Amirbek", role: "Sheet",    made: "Collected the survey answers in Google Sheets and made our chart." },
    { name: "Ahmadov Adham", role: "Website",  made: "Planned the website, built it with help from Claude (AI) and published it." }
  ],

  // One sentence about AI. Say honestly what AI helped with.
  // If you did not use AI, write: "We did not use AI."
  aiSentence: "We used Claude to help write the code of this website and to draw the poster and pictures. We did the rest ourselves.",   // e.g. "We used Claude to help write the code of this website. We did the rest ourselves."

  /*
   * PHOTOS — put your photo files in the "images" folder, then write the file name here,
   * for example "images/poster.jpg". Leave "" to show an empty frame.
   * Use small JPG files (under about 300 KB each) so the site stays fast.
   * Photos of people only when they say yes. No phone numbers, addresses or ID numbers in photos.
   */
  photos: {
    // caption: text under the picture (leave it out to use the normal caption)
    poster:         { src: "images/poster.svg",   alt: "Poster: Lost in Ichan Kala? Scan the stand and read in your language, no internet needed.",
                      caption: "Our poster (digital version, drawn with Claude AI)" },
    personDrawing:  { src: "images/person.svg",   alt: "A lost tourist in Ichan Kala. The phone has no signal. The tourist asks: What is this building?",
                      caption: "The person with the problem: a lost tourist (drawn with Claude AI)" },
    solutionDrawing:{ src: "images/solution.svg", alt: "Our solution in 3 steps: find the stand, scan the QR code with no internet, read the text in Uzbek, Russian or English.",
                      caption: "Our solution (drawn with Claude AI)" }
  },

  // Problem and data
  howMightWe: "How might we help tourists in Ichan Kala read about each monument in their own language, without internet?",

  // Your chart: one question from your Form and how many people chose each answer.
  // Replace null with a number, e.g. count: 12. Add or remove answers as you need.
  chart: {
    question: "Which language do you prefer?",
    people: 15,          // how many people answered (percent is counted from this)
    multipleChoice: true, // people could choose more than one answer
    answers: [
      { label: "Uzbek", count: 13 },
      { label: "English", count: 10 },
      { label: "Russian", count: 6 },
      { label: "Other", count: 2 }
    ]
  },

  // Your 2 best numbers from the survey (value + what it means)
  bestNumbers: [
    { value: "9 of 15", text: "people chose an offline QR code as the most convenient way to get information" },
    { value: "6 of 15", text: "people searched 5 minutes or more for one monument, or never found the information" }
  ],

  // Solution details: your twist, 1 benefit, 1 limit, 1 risk
  solution: {
    twist:   "The QR code holds the text itself, not a website link — so it works with no internet at all.",
    benefit: "Every visitor can read about the monument in Uzbek, Russian or English, for free, with only a phone camera.",
    limit:   "A QR code can only hold a short text, so each stand gives a few sentences, not a full history.",
    risk:    "Sun, rain or visitors could damage or move the printed stands, so they need checking and reprinting."
  },

  // Design steps: a photo of each of your 5 steps (put files in the "images" folder)
  designSteps: [
    { title: "Step 1", caption: "STEP_1_WHAT_WE_DID", src: "", alt: "Photo of design step 1" },
    { title: "Step 2", caption: "STEP_2_WHAT_WE_DID", src: "", alt: "Photo of design step 2" },
    { title: "Step 3", caption: "STEP_3_WHAT_WE_DID", src: "", alt: "Photo of design step 3" },
    { title: "Step 4", caption: "STEP_4_WHAT_WE_DID", src: "", alt: "Photo of design step 4" },
    { title: "Step 5", caption: "STEP_5_WHAT_WE_DID", src: "", alt: "Photo of design step 5" }
  ],

  // Survey results — fill these in when your survey is finished.
  // Leave as "__" to show an empty placeholder.
  surveyResults: {
    averageSearchTime: "≈ 5",       // e.g. "12"  (shown as "12 min")
    mostNeededLanguages: "Uzbek, English",     // e.g. "English, Russian, Chinese"
    respondents: "15",              // number of people who answered
    // Short note under the numbers (leave "" to show nothing)
    note: "Our survey of 15 people, December 2026. The average search time is estimated from the answer ranges (for example, \"1-5 minutes\" counted as 3)."
  },

  year: 2026
};
