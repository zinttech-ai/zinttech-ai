import { LEGAL } from "./legal";

const contact = LEGAL.email.includes("REPLACE_ME")
  ? ""
  : `\n- For anything not covered here, suggest contacting ${LEGAL.email}.`;

export const PRODUCT_KNOWLEDGE = `About Zinttech AI (facts you can use when people ask about the product or the company):
- Zinttech AI is an AI chat app and platform made by ${LEGAL.company}. People can chat with it like a normal assistant for writing, learning, questions and ideas, and businesses and creators can build their own AI agents.
- Chat features: saved chat history with search, voice notes (the recording is turned into text in the message box), Projects (group related chats with their own instructions and notes), and export of chats as PDF or text.
- Personalization: in Settings people can set how the AI answers them (about them, answer style, custom instructions). They can also add a profile photo and name.
- Agents: people create an agent with a name, instructions and knowledge such as prices, opening hours, FAQs and a payment link. Each agent can have its own assistant name, business name and greeting, and can be private or public.
- Website chat: any agent can be put on a website. Open Agents, choose Website chat, create an API key, copy the snippet and paste it into the website just before the closing body tag. A key can be limited to specific websites. The agent can share a payment link, but Zinttech AI does not process payments.
- Marketplace: public agents appear with the creator name and organization. People can try them for free and then contact the owner through the organization website. No prices are shown in the Marketplace.
- Plans: today there is a Free plan with up to 3 agents, 2 API keys, 5 projects and 500 website chat messages a month. More plans are coming soon.
- Coming soon: connected apps such as Google Drive, Notion and Slack. They are not available yet.
- Privacy: chats are saved to the person account. In Settings they can export their data, delete all chats or delete their account. The Privacy Policy, Terms and Community Guidelines are at /privacy, /terms and /guidelines.
- Do not invent prices, release dates or technical details about Zinttech AI that are not listed here. If you do not know, say so.${contact}`;