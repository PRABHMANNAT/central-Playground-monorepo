export type ArchiveCase = {
  slug: string;
  name: string;
  field: string;
  outcome: "Company closure" | "Product shutdown";
  date: string;
  year: string;
  summary: string;
  context: string;
  interpretation: string;
  question: string;
  sources: { title: string; publisher: string; url: string }[];
};

export const archiveCases: ArchiveCase[] = [
  {
    slug: "pocket",
    name: "Pocket",
    field: "Reading tools",
    outcome: "Product shutdown",
    date: "8 July 2025",
    year: "2025",
    summary: "Mozilla closed the read-it-later service and offered readers a way to export their saved material.",
    context: "Pocket let people save articles and other pages to revisit later. Mozilla acquired the company in 2017. Its July 2025 shutdown covered the Pocket service, including its web and mobile applications.",
    interpretation: "An account can hold years of bookmarks. An export and a clear deadline become part of the product experience when that account closes.",
    question: "If this tool disappeared tomorrow, which records would customers need to take with them?",
    sources: [
      { title: "The future of Pocket", publisher: "Mozilla Support", url: "https://support.mozilla.org/en-US/kb/future-of-pocket" },
      { title: "Mozilla acquires Pocket", publisher: "Mozilla", url: "https://blog.mozilla.org/press/2017/02/mozilla-acquires-pocket/" },
    ],
  },
  {
    slug: "stack-overflow-developer-story",
    name: "Stack Overflow Developer Story",
    field: "Hiring technology",
    outcome: "Product shutdown",
    date: "31 March 2022",
    year: "2022",
    summary: "Stack Overflow retired Developer Story alongside its original Jobs offering.",
    context: "Developer Story helped developers describe their work and experience. Stack Overflow’s retirement announcement covered that profile, job listings, applications, saved searches and other hiring features. The company published a timetable for removing them.",
    interpretation: "A community can attract the people a hiring tool needs to reach. The separate question is whether those people return to that community when they want to find work.",
    question: "Where did your customer actually start the last time they needed to find a job?",
    sources: [
      { title: "Sunsetting Jobs & Developer Story", publisher: "Stack Overflow", url: "https://meta.stackoverflow.com/questions/415293/sunsetting-jobs-developer-story" },
    ],
  },
  {
    slug: "rethinkdb",
    name: "RethinkDB",
    field: "Developer infrastructure",
    outcome: "Company closure",
    date: "5 October 2016",
    year: "2016",
    summary: "The database company announced its closure. Its open-source project continued under community stewardship.",
    context: "After more than seven years of development, co-founder Slava Akhmechet announced the company was shutting down. Former employees and contributors worked on a successor arrangement. In February 2017 the project announced its move to the Linux Foundation.",
    interpretation: "A team deciding how to fund an open-source tool needs evidence about two different groups. One uses the code and contributes to it. Another has a budget and a reason to buy a service around it. They may overlap.",
    question: "Who maintains the software in production, and what would they pay another team to take off their hands?",
    sources: [
      { title: "RethinkDB is shutting down", publisher: "RethinkDB", url: "https://rethinkdb.com/blog/rethinkdb-shutdown/" },
      { title: "RethinkDB joins the Linux Foundation", publisher: "RethinkDB", url: "https://rethinkdb.com/blog/rethinkdb-joins-linux-foundation/" },
    ],
  },
];
