import LegalPage from "../../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = { title: "Community Guidelines | Zinttech AI" };

export default function Guidelines() {
  return (
    <LegalPage title="Community Guidelines">
      <p>
        Zinttech AI should be useful, honest and safe for everyone. These
        guidelines apply to chats, agents and everything shared in the
        Marketplace.
      </p>

      <h2>What is not allowed</h2>
      <ul>
        <li>Illegal activity, or help with committing crimes.</li>
        <li>Scams, fraud, phishing or tricking people out of money or details.</li>
        <li>Pretending to be a real person, business or organization you are not.</li>
        <li>Harassment, threats, hate or abuse aimed at people or groups.</li>
        <li>Any sexual content involving minors. This is never allowed and will be reported.</li>
        <li>Sexually explicit content.</li>
        <li>Instructions for violence, self-harm, weapons or dangerous acts.</li>
        <li>Malware, hacking tools or attempts to break into systems.</li>
        <li>Collecting or exposing other people private information.</li>
        <li>Spam, fake reviews, or misleading claims.</li>
        <li>
          Presenting an agent as a licensed doctor, lawyer, financial adviser
          or other professional when it is not.
        </li>
      </ul>

      <h2>Extra rules for agents</h2>
      <ul>
        <li>Be honest that it is an AI when someone sincerely asks.</li>
        <li>
          Never ask for card numbers, passwords, PINs or ID numbers in a chat.
          Send payments only through the business own payment page.
        </li>
        <li>
          Do not put passwords, private phone numbers or other secrets in a
          public agent. People may be able to get the AI to repeat what it was
          told.
        </li>
        <li>
          Only publish agents about businesses, topics and brands you have the
          right to represent.
        </li>
        <li>
          Make sure the organization name and website you give are really
          yours.
        </li>
      </ul>

      <h2>When you try agents</h2>
      <p>
        Do not share sensitive personal information, such as bank details or
        passwords, with any agent. Check anything important directly with the
        organization before you pay or decide.
      </p>

      <h2>Reporting</h2>
      <p>
        See something that breaks these guidelines? Use the Report button on
        the agent in the Marketplace, or email {LEGAL.email}.
      </p>

      <h2>What happens if rules are broken</h2>
      <p>
        We may remove content, take an agent off the Marketplace, limit an
        account, or close it. For serious cases, we may inform the authorities.
      </p>
    </LegalPage>
  );
}