import { useQuery } from "@apollo/client";
import { addApolloState, getApolloClient } from "@faustwp/core";
import Head from "next/head";
import Link from "next/link";
import Footer from "../components/footer";
import Header from "../components/header";
import { HEADER_MENU_QUERY } from "../queries/MenuQueries";
import { SITE_DATA_QUERY } from "../queries/SiteSettingsQuery";
import styles from "../styles/anniversary.module.css";

const WORSHIP_IMAGE =
  "https://westminster-presbyterian-church.local/wp-content/uploads/2024/11/150th-Worship-042.jpg";
const MUSTARD_IMAGE =
  "https://westminster-presbyterian-church.local/wp-content/uploads/2024/02/Mustard-Seed-Field.jpeg";
const CHAPEL_IMAGE =
  "https://westminster-presbyterian-church.local/wp-content/uploads/2024/05/Memorial-Chapel-Exterior-scaled.jpg";

const timelineItems = [
  {
    range: "1974 - 1979",
    href: "/150th-timeline/#70s",
    year: "1978",
    text: "Pastor Gordon Stewart inaugurates the Theologians-in-Residence series which brought prominent theologians to church and campus.",
  },
  {
    range: "1980 - 1989",
    href: "/150th-timeline/#80s",
    year: "1981",
    text: "Area for nursery school playground and church events created after razing area known as Larcamp property.",
  },
  {
    range: "1990 - 1999",
    href: "/150th-timeline/#90s",
    year: "1999",
    text: "Media Committee continued its efforts to make Westminster Church a known presence in the Wooster community.",
  },
  {
    range: "2000 - 2009",
    href: "/150th-timeline/#00s",
    year: "2004",
    text: "Moved services from McGaw Chapel to current home of Mackey Hall.",
  },
  {
    range: "2010 - 2019",
    href: "/150th-timeline/#10s",
    year: "2018",
    text: "Eniko Ferency selected as candidate by Pastor Nominating Committee.",
  },
  {
    range: "2020 - Present",
    href: "/150th-timeline/#20s",
    year: "2024",
    text: "Westminster celebrates 150th Anniversary with numerous projects including this timeline, memories, archives, and a mission project.",
  },
];

function SectionHeading({ icon, title }) {
  return (
    <div className={styles.sectionHeading}>
      <span aria-hidden="true" className={`${styles.icon} ${styles[icon]}`} />
      <h2>{title}</h2>
    </div>
  );
}

function ButtonLink({ children, href }) {
  return (
    <Link className={styles.buttonLink} href={href}>
      {children}
    </Link>
  );
}

export default function AnniversaryPage() {
  const siteDataQuery = useQuery(SITE_DATA_QUERY) || {};
  const headerMenuDataQuery = useQuery(HEADER_MENU_QUERY) || {};

  const siteData = siteDataQuery?.data?.generalSettings || {};
  const menuItems = headerMenuDataQuery?.data?.primaryMenuItems?.nodes || {
    nodes: [],
  };
  const { title: siteTitle, description: siteDescription } = siteData;

  return (
    <>
      <Head>
        <title>{`150th Anniversary - ${siteTitle || "Westminster Presbyterian Church"}`}</title>
        <meta
          name="description"
          content="Celebrating 150 years of faith, community, and service at Westminster Presbyterian Church."
        />
      </Head>

      <Header
        siteTitle={siteTitle}
        siteDescription={siteDescription}
        menuItems={menuItems}
      />

      <main className={styles.page}>
        <section className={styles.hero}>
          <h1>Celebrating 150 Years of Faith and Community</h1>
          <p>
            Join us in celebrating a remarkable milestone, 150 years of faith,
            community, and service at Westminster Presbyterian Church!
          </p>
        </section>

        <section className={styles.section}>
          <SectionHeading icon="calendarIcon" title="Celebrating Together" />
          <p>
            As we commemorate this significant anniversary, we invite you to
            join us in celebrating our rich history, our vibrant present, and
            our promising future. To celebrate this achievement, we have planned
            a few special events during the first weekend of May that honor our
            past, celebrate our present, and envision our future.
          </p>
          <div className={styles.centeredAction}>
            <ButtonLink href="/an-invitation-to-westminsters-150th-celebration/">
              View Celebratory Events
            </ButtonLink>
          </div>
          <img
            alt="People gathered for Westminster Presbyterian Church's 150th anniversary worship"
            className={styles.worshipImage}
            src={WORSHIP_IMAGE}
          />
        </section>

        <section className={styles.section}>
          <SectionHeading
            icon="missionIcon"
            title="Anniversary Mission Project with Undue Medical Debt"
          />
          <p>
            In honor of our 150th anniversary, we are embarking on a special
            mission project with Undue Medical Debt. Together, we aim to
            alleviate medical debt for individuals and families in need within
            our community. This initiative reflects our commitment to serving
            others and making a positive impact on the lives of those facing
            financial hardship due to medical expenses.
          </p>
          <div className={styles.centeredAction}>
            <ButtonLink href="/a-mustard-seed-campaign-rip-medical-debt/">
              Learn More About Our Mission Project
            </ButtonLink>
          </div>
          <img
            alt="A field of yellow mustard flowers"
            className={styles.mustardImage}
            src={MUSTARD_IMAGE}
          />
        </section>

        <section className={styles.section}>
          <SectionHeading icon="memoryIcon" title="Share Your Memories" />
          <p>
            Do you have a special memory, a cherished story, or a meaningful
            experience at Westminster Presbyterian Church? We would love to hear
            from you! Share your memories with us and be part of our anniversary
            celebration. Your stories are an integral part of our history and a
            source of inspiration for generations to come.
          </p>
          <div className={styles.buttonGrid}>
            <ButtonLink href="/150th-memories/">
              View Our Collection of Memories
            </ButtonLink>
            <ButtonLink href="/add-your-reflection/">
              Submit Your Memories
            </ButtonLink>
            <ButtonLink href="/story-corp-biographies/">
              View Story Corps Biographies
            </ButtonLink>
          </div>
        </section>

        <section className={styles.section}>
          <SectionHeading icon="historyIcon" title="Explore Our History" />
          <p>
            Learn more about our milestones, events, and achievements over the
            past 50 years by exploring our timeline. Remembering our past is not
            just about honoring where we&apos;ve been; it&apos;s about
            recognizing the foundation upon which we continue to build our
            future.
          </p>
          <div className={styles.buttonGrid}>
            <ButtonLink href="/150th-timeline/">View Our Timeline</ButtonLink>
            <ButtonLink href="/add-an-event-to-our-timeline/">
              Add an Event to Our Timeline
            </ButtonLink>
          </div>
          <h3 className={styles.previewTitle}>
            See a preview of our timeline below:
          </h3>
          <div className={styles.timeline}>
            {timelineItems.map((item) => (
              <article className={styles.timelineItem} key={item.range}>
                <h4>{item.range}</h4>
                <Link href={item.href}>View {item.range}</Link>
                <p>
                  <strong>{item.year}:</strong> {item.text}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <SectionHeading
            icon="archiveIcon"
            title="From the Archives: Exploring Our Past"
          />
          <p>
            Delve into our rich history with a collection of notable documents,
            news clippings, and photos that showcase pivotal moments and
            cherished memories from our past. Explore the stories behind these
            artifacts and gain a deeper understanding of our church&apos;s
            journey through the years.
          </p>
          <div className={styles.centeredAction}>
            <ButtonLink href="/from-the-archives-exploring-our-past/">
              Explore the Archives
            </ButtonLink>
          </div>
          <figure className={styles.archiveFigure}>
            <img alt="Memorial Chapel exterior" src={CHAPEL_IMAGE} />
            <figcaption>Memorial Chapel Exterior</figcaption>
          </figure>
        </section>

        <section className={styles.section}>
          <SectionHeading icon="updateIcon" title="Stay Updated" />
          <p>
            To stay updated on all our 150th anniversary events and activities,
            be sure to follow us on social media and subscribe to our
            newsletter. We&apos;ll keep you informed about upcoming events,
            special announcements, and opportunities to get involved.
          </p>
          <h3 className={styles.smallHeading}>
            Find Us on Social Media or Sign Up For Updates
          </h3>
          <div className={styles.updateActions}>
            <a
              aria-label="Facebook"
              className={styles.socialButton}
              href="https://www.facebook.com/wpcwooster"
              rel="noopener noreferrer"
              target="_blank"
            >
              f
            </a>
            <a
              aria-label="Instagram"
              className={styles.socialButton}
              href="https://www.instagram.com/wpc_wooster"
              rel="noopener noreferrer"
              target="_blank"
            >
              i
            </a>
            <a
              aria-label="YouTube"
              className={styles.socialButton}
              href="https://www.youtube.com/user/westminsterwooster"
              rel="noopener noreferrer"
              target="_blank"
            >
              y
            </a>
            <ButtonLink href="/sign-up-for-update/">
              Sign Up for Updates
            </ButtonLink>
          </div>
          <p className={styles.note}>
            <sup>
              * If you are currently receiving news and updates from us, you
              don&apos;t need to subscribe again *
            </sup>
          </p>
        </section>

        <p className={styles.thanks}>
          Thank you for being part of our journey as we celebrate 150 years of
          faith, community, and service at Westminster Presbyterian Church.
          <br />
          Here&apos;s to many more years of making a difference together!
        </p>
      </main>

      <Footer />
    </>
  );
}

export async function getStaticProps() {
  const client = getApolloClient();

  await Promise.all([
    client.query({ query: SITE_DATA_QUERY }),
    client.query({ query: HEADER_MENU_QUERY }),
    client.query({ query: Footer.query }),
  ]);

  return addApolloState(client, {
    props: {},
    revalidate: 1800,
  });
}
