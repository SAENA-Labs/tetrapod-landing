import { company } from "@/ui/company";

type Policy = {
  title: string;
  intro: string;
  contact: string;
  sections: readonly {
    id: string;
    heading: string;
    paragraphs: readonly string[];
  }[];
};

export const policies = {
  terms: {
    title: "Terms of Service",
    intro: "These terms cover the public TETRAPOD website, its interactive demonstrations and the materials you can take away for your team.",
    contact: "Website terms and permissions",
    sections: [
      {
        id: "scope",
        heading: "Using this site",
        paragraphs: [
          `${company.en.name} operates TETRAPOD. You can explore product designs, compare sample records and prepare a pilot brief here without opening an account.`,
          "A pilot, purchase, installation or support arrangement requires a separate agreement. If your organization already has an agreement with us, that agreement governs the services it covers.",
        ],
      },
      {
        id: "examples",
        heading: "Product examples and estimates",
        paragraphs: [
          "The ERP records, approvals and workloads in the demonstrations are examples. Choosing an approval in a demonstration leaves your organization’s records unchanged.",
          "Renders illustrate design ideas. Capacity estimates depend on the model, configuration and workload. Before making a purchase or deployment decision, confirm specifications, compatibility and availability with us in writing.",
        ],
      },
      {
        id: "briefs",
        heading: "Pilot briefs and AI tools",
        paragraphs: [
          "Use fictional or appropriately redacted examples. Only include material you have permission to use. Saving a brief creates a file on your device. To start a conversation with us, contact us separately.",
          "Ask AI prepares a prompt that you can paste into a service of your choice. That service’s terms apply when you share the prompt. Check its answer against the original records and have an authorized person review any consequential decision.",
        ],
      },
      {
        id: "materials",
        heading: "Sharing and attribution",
        paragraphs: [
          "You may share links to this site and use the supplied prompts and pilot briefs in your team’s evaluation. Please keep context and attribution with excerpts so readers can distinguish examples from product commitments.",
          "Saena Labs and its licensors retain rights in the site’s text, graphics, software and models. Contact us before using our name or artwork in a way that suggests an endorsement. Separate licenses continue to apply to third-party materials.",
        ],
      },
      {
        id: "responsible-use",
        heading: "Responsible use",
        paragraphs: [
          "Respect other people’s privacy and the limits of your access. Do not interfere with the site, try to obtain another person’s information or use our demonstrations to impersonate a customer or employee.",
          "If you encounter a problem, stop where you found it. Send us the page address and a short description without credentials or private records.",
        ],
      },
      {
        id: "changes",
        heading: "Availability and changes",
        paragraphs: [
          "We may revise a demonstration, change an estimate or retire a page as the research develops. Save a copy of any brief you need. Some features depend on browser support, device capabilities and access to third-party sites.",
          "Changes to these website terms will appear here. Nothing in these terms limits rights that applicable law protects.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: "What happens when you visit TETRAPOD, write a pilot brief, copy a prompt or contact Saena Labs.",
    contact: "Website privacy requests",
    sections: [
      {
        id: "visits",
        heading: "Opening a page",
        paragraphs: [
          `When you open a page, your browser requests files from the infrastructure serving this website for ${company.en.name}. A request includes technical information such as your IP address, the requested path and browser details. The server uses this information to deliver the page and may record it for troubleshooting and security.`,
          "You can browse without a user account. This website does not ask for an ERP login or connect to your company’s records.",
        ],
      },
      {
        id: "local-tools",
        heading: "Your pilot brief and examples",
        paragraphs: [
          "The pilot planner holds your chosen product and task description in the open form. The form has no submission step. Closing it discards the draft from the application.",
          "Copy brief puts text on your clipboard. Save brief creates a text file on your device. These copies can remain in your files, clipboard history or synced devices after you leave the page. You control when to clear them.",
        ],
      },
      {
        id: "prompts",
        heading: "Ask AI and outside services",
        paragraphs: [
          "Ask AI creates a prompt from the product descriptions on this site. Copying it does not send a request to an AI provider. If you paste it into another tool, that provider handles the text under its own policies.",
          "Links to research and hardware references open external sites. Some animated diagram exports download encoding software from jsDelivr. Those services receive the technical information needed to respond to your browser’s request.",
        ],
      },
      {
        id: "preferences",
        heading: "Browser preferences and diagnostics",
        paragraphs: [
          "The diagram viewer can save your theme and motion settings in local storage so they persist across visits. Clear this site’s data in your browser to remove these preferences. Blocking storage may cause the viewer to forget your settings.",
          "The optional checks on Service Status run in your browser. They examine support for features used by the site. The checks do not read the contents of your clipboard or send the results to Saena Labs.",
        ],
      },
      {
        id: "inquiries",
        heading: "Contacting us",
        paragraphs: [
          "When you email, call or write to us, we receive the contact details and message you provide. We use them to understand your request, reply and handle follow-up questions. Share only the information needed to explain the issue.",
          "Email and telephone providers handle communications as part of delivering them. Please leave out passwords, customer records, identification documents and confidential business files.",
        ],
      },
      {
        id: "retention",
        heading: "Retention and deletion",
        paragraphs: [
          "The site does not keep a server copy of drafts created in the pilot planner. A brief you later choose to email becomes part of that correspondence.",
          "Website logs and correspondence have separate retention requirements. To ask which records we hold about you, how long we keep them or how to request deletion, contact us with the approximate date and channel you used.",
        ],
      },
      {
        id: "requests",
        heading: "Your choices and requests",
        paragraphs: [
          "You can request access to personal information about you, ask us to correct or delete it, or ask us to restrict processing. We may need to verify your identity before discussing a record. Applicable law may require us to retain certain records.",
          "Use the contact details below and describe your request briefly. If you are asking about a customer’s on-site installation, start with the organization that manages that system. This policy covers the public website.",
        ],
      },
    ],
  },
  guidelines: {
    title: "Community Guidelines",
    intro: "How to share a TETRAPOD example, discuss a pilot and report a concern without exposing the people or records behind the work.",
    contact: "Community questions and reports",
    sections: [
      {
        id: "participation",
        heading: "Who these guidelines are for",
        paragraphs: [
          "These guidelines apply when you contact our team, share a demonstration or take part in a pilot discussion. They also apply to screenshots, sample files and AI-generated summaries you bring into that conversation.",
        ],
      },
      {
        id: "records",
        heading: "Use fictional records",
        paragraphs: [
          "To explain a mismatch, a made-up order for 24 parts and a receipt for 22 are enough. Replace actual supplier names, prices, account numbers and document references before showing the example.",
          "Check the edges of a screenshot as well as the main window. Browser tabs, filenames and notifications can identify a customer or reveal an internal system.",
        ],
      },
      {
        id: "claims",
        heading: "Keep evidence with the claim",
        paragraphs: [
          "Label assumptions, estimates and AI-generated conclusions. If you share a performance result, include the workload, configuration and conditions needed to understand it. Keep illustrations separate from measurements.",
          "If you find a mistake in material you shared, correct it where the original audience can see the change.",
        ],
      },
      {
        id: "decisions",
        heading: "Respect review and approval",
        paragraphs: [
          "An AI draft can help a reviewer locate a discrepancy. Only someone with the right authority should approve a payment, change an inventory record or grant access to a system.",
          "Never use another person’s identity, credentials or approval history to make a demonstration look authentic.",
        ],
      },
      {
        id: "conduct",
        heading: "Make disagreement useful",
        paragraphs: [
          "Point to the step, input or assumption you disagree with and explain what you expected. Give others room to respond. Harassment, threats, discrimination, spam and sharing someone’s private details without consent are unacceptable.",
        ],
      },
      {
        id: "reports",
        heading: "Report concerns privately",
        paragraphs: [
          "Send the page link, approximate time and a short account of what happened. If an issue exposes sensitive information, stop interacting with it and leave the information out of your message.",
          "For a correction or follow-up, refer to your earlier message and describe what has changed. If more detail is needed, agree on an appropriate way to share it with our team first.",
        ],
      },
    ],
  },
} as const satisfies Record<"terms" | "privacy" | "guidelines", Policy>;
