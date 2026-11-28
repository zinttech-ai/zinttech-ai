import LegalPage from "../../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = { title: "Privacy Policy | Zinttech AI" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        {LEGAL.company} (we, us) runs Zinttech AI, an AI chat app where people
        can talk to an AI, build their own AI agents, and share agents in a
        marketplace. This policy explains what information we collect, why, and
        what choices you have.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          Account: your email address and password. Your password is stored in
          scrambled (hashed) form by our login provider, so we cannot read it.
        </li>
        <li>
          Profile: your name, photo, organization name and website, and any
          About you text or custom instructions you choose to add.
        </li>
        <li>
          Chats: the messages you send and the replies you receive, saved in
          your chat history.
        </li>
        <li>
          Voice notes: the recording is sent to our AI provider to be turned
          into text, and we do not store the audio. The text appears in your
          message box.
        </li>
        <li>
          Agents: the name, description, instructions, knowledge and visibility
          setting you give each agent, and your API keys. API keys are stored
          only as a one-way hash plus their first few characters.
        </li>
        <li>
          Feedback and reports: ratings and comments you submit about replies,
          and reports you make about agents.
        </li>
        <li>
          Usage counts: how many messages are sent through your account, agents
          and API keys, so we can apply limits and prevent abuse.
        </li>
        <li>
          Technical data: our hosting and database providers may keep standard
          technical logs, such as IP addresses and browser type.
        </li>
      </ul>

      <h2>2. Website chat widget</h2>
      <p>
        Businesses can add an agent to their own website. When a visitor sends
        a message there, it is sent to our servers so the agent can reply. We
        do not save these visitor conversations on our servers. They stay in
        the visitor browser tab for that session. We only record that a message
        was sent, as a count. The business that placed the agent on its website
        is responsible for telling its visitors how it handles their
        information.
      </p>

      <h2>3. How we use information</h2>
      <ul>
        <li>To run the app, save your chats and show your profile.</li>
        <li>To follow your personalization settings when the AI replies.</li>
        <li>To apply plan limits, secure the service and stop abuse.</li>
        <li>To review reports and keep the marketplace safe.</li>
        <li>To understand feedback and improve the service.</li>
      </ul>

      <h2>4. Who we share information with</h2>
      <p>We use trusted service providers to run Zinttech AI:</p>
      <ul>
        <li>Supabase, for login, the database and photo storage.</li>
        <li>
          Google, for generating AI replies, turning voice notes into text, and
          web search for the main assistant.
        </li>
        <li>A hosting provider that runs the app.</li>
      </ul>
      <p>
        Important: while we use a free AI plan, Google may use the content sent
        to it to improve its products. Please do not share sensitive personal
        information in chats, agent instructions or agent knowledge. If we
        change AI provider, we will update this policy.
      </p>
      <p>
        When you make an agent public, the agent name, description, your name,
        organization name and website are shown to other signed-in users. Your
        agent instructions and knowledge are not displayed, but the AI reads
        them to answer, so a determined person may be able to make the AI
        repeat parts of them. Never put secrets in a public agent.
      </p>
      <p>
        We do not sell your personal information. We may share information if
        the law requires it or to protect people from harm.
      </p>

      <h2>5. How long we keep information</h2>
      <p>
        We keep your information while your account is active. You can ask us
        to delete your account and data at any time (see Your choices below).
        We may keep limited records for security, legal or abuse-prevention
        reasons.
      </p>

      <h2>6. Your choices and rights</h2>
      <p>
        You can edit your profile and agents in the app. You may also ask us to
        give you a copy of your information, correct it, or delete it, and you
        may object to certain uses, depending on the law that applies to you.
        Contact us at {LEGAL.email} and we will respond within a reasonable
        time.
      </p>

      <h2>7. Security</h2>
      <p>
        We use encryption in transit and access controls to protect your
        information. No online service is perfectly secure, so please use a
        strong, unique password.
      </p>

      <h2>8. Children</h2>
      <p>
        Zinttech AI is only for people aged {LEGAL.minAge} or older. We do not
        knowingly collect information from anyone younger. If you believe a
        young person has given us information, contact us and we will delete
        it.
      </p>

      <h2>9. Other countries</h2>
      <p>
        Our providers may process information in other countries. By using the
        service you understand your information may be transferred outside
        your own country.
      </p>

      <h2>10. Changes and contact</h2>
      <p>
        We may update this policy and will change the date above when we do.
        Questions? Email {LEGAL.email}.
      </p>
    </LegalPage>
  );
}