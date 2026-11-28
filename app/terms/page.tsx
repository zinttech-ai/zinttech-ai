import Link from "next/link";
import LegalPage from "../../components/LegalPage";
import { LEGAL } from "../../lib/legal";

export const metadata = { title: "Terms of Service | Zinttech AI" };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms are an agreement between you and {LEGAL.company} (we, us)
        about your use of Zinttech AI. By creating an account or using the
        service, you agree to them, to our{" "}
        <Link href="/privacy">Privacy Policy</Link> and to our{" "}
        <Link href="/guidelines">Community Guidelines</Link>.
      </p>

      <h2>1. Who can use Zinttech AI</h2>
      <p>
        You must be at least {LEGAL.minAge} years old and able to enter into a
        binding agreement. If you use Zinttech AI for a business, you confirm
        you can accept these terms for that business.
      </p>

      <h2>2. Your account</h2>
      <p>
        Give accurate information and keep your password private. You are
        responsible for everything that happens on your account. Tell us
        quickly if you think someone else has accessed it.
      </p>

      <h2>3. What the service is, and its limits</h2>
      <p>
        Zinttech AI lets you chat with an AI and create AI agents. AI can make
        mistakes, can be out of date, and can sound confident when it is wrong.
        Replies are not professional medical, legal, financial or safety
        advice. Always check important information before you rely on it.
      </p>

      <h2>4. Your content</h2>
      <p>
        You keep ownership of what you put into Zinttech AI, including your
        messages, agent instructions and knowledge. You give us permission to
        store, process and display it as needed to run the service, including
        sending it to our AI and infrastructure providers. If you make an agent
        public, you also allow us to show its name, description, your name and
        organization, and to let other users try it. You promise you have the
        right to use everything you upload.
      </p>

      <h2>5. Acceptable use</h2>
      <p>
        You must follow our Community Guidelines and the law. You must not try
        to break, overload or reverse engineer the service, get around limits,
        or use it to harm others.
      </p>

      <h2>6. Agents on your own website</h2>
      <p>
        If you place an agent on a website or app, you are responsible for what
        it says to your customers, for keeping your API keys secret, and for
        following the laws that apply to your business. You must make it clear
        to your customers that they are talking to an AI, and you must not use
        an agent to collect card numbers, passwords or similar sensitive
        details. We may limit or block keys that are abused. You should
        restrict each key to your own website addresses.
      </p>

      <h2>7. The Marketplace</h2>
      <p>
        The Marketplace lists agents that people have chosen to make public. We
        do not check, endorse or guarantee any agent, owner or organization.
        Any dealings between a user and an agent owner, including any purchase,
        are only between them, and we are not a party to them. Prices are not
        shown in the Marketplace. We may remove any agent at any time.
      </p>

      <h2>8. Payments</h2>
      <p>
        Zinttech AI does not process payments between businesses and their
        customers. If an agent shares a payment link, that payment is handled
        entirely by the business and its payment provider. Free and paid plans
        have limits on agents, API keys, team members and messages. We will
        explain paid plan prices and billing before you are charged.
      </p>

      <h2>9. Suspension and ending your account</h2>
      <p>
        You may stop using Zinttech AI at any time. We may suspend or end
        accounts or remove content that break these terms or the Guidelines, put
        others at risk, or are required by law.
      </p>

      <h2>10. No promises, and limits on our responsibility</h2>
      <p>
        The service is provided as is and as available. We do not promise it
        will always work or be error-free. To the extent the law allows, we are
        not responsible for indirect or consequential losses, for lost profits,
        or for decisions you or others make based on AI replies. Nothing in
        these terms limits rights you have under law that cannot be limited.
      </p>

      <h2>11. Changes</h2>
      <p>
        We may update these terms and will change the date above. If you keep
        using Zinttech AI after a change, you accept the updated terms.
      </p>

      <h2>12. Governing law and contact</h2>
      <p>
        These terms are governed by the laws of {LEGAL.country}. Questions?
        Email {LEGAL.email}.
      </p>
    </LegalPage>
  );
}