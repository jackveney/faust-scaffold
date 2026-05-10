import { useQuery } from "@apollo/client";
import { addApolloState, getApolloClient } from "@faustwp/core";
import Head from "next/head";
import Link from "next/link";
import Footer from "../components/footer";
import Header from "../components/header";
import { HEADER_MENU_QUERY } from "../queries/MenuQueries";
import { SITE_DATA_QUERY } from "../queries/SiteSettingsQuery";
import styles from "../styles/where-we-worship.module.css";

const BUILDING_IMAGE =
  "https://westminster-presbyterian-church.local/wp-content/uploads/2024/05/photo_of_westminster_outside.jpg";
const PARKING_MAP_IMAGE =
  "https://westminster-presbyterian-church.local/wp-content/uploads/2024/05/ParkingMap05072024-e1715117511480.png";
const MAP_EMBED_URL =
  "https://maps.google.com/maps?q=Westminster%20Presbyterian%20Church%2C%20353%20E%20Pine%20Street%2C%20Wooster%2C%20Ohio%2044691&t=m&z=13&output=embed&iwloc=near";

export default function WhereWeWorship() {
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
        <title>{`Where We Worship - ${siteTitle || "Westminster Presbyterian Church"}`}</title>
        <meta
          name="description"
          content="Westminster Presbyterian Church worships in Mackey Hall located in the Westminster Church House on the campus of the College of Wooster."
        />
      </Head>

      <Header
        siteTitle={siteTitle}
        siteDescription={siteDescription}
        menuItems={menuItems}
      />

      <main className={styles.page}>
        <section className={styles.hero}>
          <h1>Where We Worship</h1>
          <p>
            Westminster Presbyterian Church worships in Mackey Hall located in
            the Westminster Church House on the campus of the College of
            Wooster.
          </p>
        </section>

        <section className={styles.locationGrid} aria-label="Worship location">
          <div className={styles.buildingImage}>
            <img
              alt="Exterior of Westminster Presbyterian Church House"
              src={BUILDING_IMAGE}
            />
          </div>

          <div className={styles.locationDetails}>
            <h2>Westminster Presbyterian Church House</h2>
            <address>
              353 East Pine St.
              <br />
              Wooster, OH 44691
            </address>
            <p>
              <strong>Sunday Worship at 10:00am</strong>
            </p>
            <p>
              Wheelchair accessible through the doors facing Pine St., closest
              to the parking lot next to the building, pictured left.
            </p>
          </div>
        </section>

        <section className={styles.accessGrid}>
          <div className={styles.accessCopy}>
            <p>
              Mackey Hall is wheelchair accessible, and we have an all gender,
              ADA-compliant restroom on the same floor. Mackey Hall is also
              equipped with a sound system and projector screen, which we
              utilize during worship and community events. Our use of A/V
              equipment ensures those who may be hard of hearing or have vision
              impairment feel welcomed and included in our community.
            </p>
          </div>

          <div className={styles.mapFrame}>
            <iframe
              aria-label="Westminster Presbyterian Church, 353 E Pine Street, Wooster, Ohio 44691"
              loading="lazy"
              src={MAP_EMBED_URL}
              title="Westminster Presbyterian Church, 353 E Pine Street, Wooster, Ohio 44691"
            />
          </div>
        </section>

        <section className={styles.parkingSection}>
          <div className={styles.parkingText}>
            <h2>Accessibility &amp; Parking</h2>
            <p>
              While our building is older and not always easy to get around, we
              are making every effort to ensure our guests, visitors, church
              members, and friends in the community can access and feel welcome
              in our space. We recognize there are significant accessibility
              issues in our building, and we are working with the College and
              our Building Committee to address them as quickly as we can. We
              appreciate your patience and grace as we continue to be
              intentional and work toward fuller inclusion for all people in our
              church and community.
            </p>
            <p>
              If you have questions or concerns about wheelchair accommodations
              and mobility needs, sound or visual aids during worship, parking,
              signage, or navigating any part of our building, please contact
              us.
            </p>
            <Link className={styles.contactButton} href="/contact-the-office/">
              Contact the Office
            </Link>
          </div>

          <a
            className={styles.parkingMap}
            href={PARKING_MAP_IMAGE}
            rel="noopener noreferrer"
            target="_blank"
          >
            <img
              alt="College of Wooster parking map near Westminster Presbyterian Church House"
              src={PARKING_MAP_IMAGE}
            />
          </a>
        </section>

        <section className={styles.parkingNotes}>
          <h3>Parking During the Week</h3>
          <p>
            During the week, visitors can park in the Westminster parking lot
            west of the building, #28 on the map, or in the College of Wooster
            parking lot #18, light blue on the map, which is south of Wishart
            Hall #29.
          </p>

          <h3>Parking on Sundays</h3>
          <p>
            We kindly ask those who are agile to park across the street from
            Westminster at the College of Wooster&apos;s large lots #18 and #19,
            which are accessible from Bever St. and Pine St. We invite those
            needing parking closer to the Mackey Hall entrance to use the six
            designated accessible spots next to the Westminster Church House
            #28, or utilize street parking along Pine St., which is available
            after 5pm on weekdays and any time on weekends.
          </p>
        </section>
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
