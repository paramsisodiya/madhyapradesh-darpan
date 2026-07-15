import { createFileRoute } from "@tanstack/react-router";
import { useSiteSettings } from "@/features/queries";
import { useLang } from "@/lib/i18n";
import { Logo } from "@/components/shared/Logo";

export const Route = createFileRoute("/_public/about")({
  head: () => ({
    meta: [
      { title: "About — Madhya Pradesh Darpan | हमारे बारे में" },
      {
        name: "description",
        content:
          "मध्य प्रदेश दर्पण के बारे में जानें — मध्य प्रदेश का विश्वसनीय डिजिटल ई-पेपर।",
      },
      { property: "og:title", content: "About — Madhya Pradesh Darpan" },
      {
        property: "og:description",
        content: "Learn about Madhya Pradesh Darpan, the trusted digital e-paper of Madhya Pradesh.",
      },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useLang();
  const { data: settings } = useSiteSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="masthead-rule pb-4">
        <Logo linkTo={null} />
        <h1 className="mt-4 text-3xl font-extrabold text-foreground md:text-4xl">
          {t("हमारे बारे में", "About Us")}
        </h1>
      </div>

      <div className="prose prose-neutral mt-6 max-w-none space-y-5 text-[15px] leading-relaxed text-foreground/90">
        <p>
          {t(
            "मध्य प्रदेश दर्पण मध्य प्रदेश का एक विश्वसनीय डिजिटल समाचार-पत्र है, जो हर शहर की सच्ची और निष्पक्ष ख़बरें पाठकों तक पहुँचाता है। हमारा उद्देश्य है — हर खबर, सच्चाई के साथ | हर कदम, प्रदेश के विकास के साथ।",
            "Madhya Pradesh Darpan is a trusted digital newspaper of Madhya Pradesh, bringing true and unbiased news from every city to its readers. Our mission is simple — Every news with truth | Every step with the state's development.",
          )}
        </p>
        <p>
          {t(
            "हम प्रतिदिन शहर-वार संस्करण प्रकाशित करते हैं, ताकि पाठक अपने शहर का पूरा अख़बार डिजिटल रूप में पढ़ सकें, पन्ने पलट सकें और डाउनलोड कर सकें।",
            "We publish daily city-wise editions so readers can read the full newspaper of their city digitally — flip through pages, zoom in, and download the PDF.",
          )}
        </p>

        <h2 className="text-xl font-bold text-foreground">
          {t("संपादकीय टीम", "Editorial Team")}
        </h2>
        <p>
          {settings?.owner_name
            ? t(
                `प्रधान संपादक: ${settings.owner_name}`,
                `Chief Editor: ${settings.owner_name}`,
              )
            : t(
                "हमारी अनुभवी संपादकीय टीम पाठकों तक विश्वसनीय समाचार पहुँचाने के लिए प्रतिबद्ध है।",
                "Our experienced editorial team is committed to delivering reliable news to readers.",
              )}
        </p>

        <h2 className="text-xl font-bold text-foreground">
          {t("हमारा मिशन", "Our Mission")}
        </h2>
        <p>
          {t(
            "पारदर्शिता, निष्पक्षता और विश्वसनीयता के साथ मध्य प्रदेश के हर कोने की आवाज़ बनना।",
            "To be the voice of every corner of Madhya Pradesh — with transparency, fairness, and credibility.",
          )}
        </p>
      </div>
    </div>
  );
}
