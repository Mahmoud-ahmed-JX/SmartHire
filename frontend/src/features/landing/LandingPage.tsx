import { Link } from "react-router-dom";
import { TargetIcon, UsersIcon, TrendingUpIcon, ShieldIcon, ArrowRightIcon, CheckCircle2Icon } from "../../components/Icons";
import styles from "./LandingPage.module.css";

export default function LandingPage() {
  return (
    <div className={styles.page}>
      {/* Fixed header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.logo}>SmartHire</h1>
          <div className={styles.headerLinks}>
            <Link to="/login" className={styles.signInLink}>Sign In</Link>
            <Link to="/register" className={styles.getStartedBtn}>Get Started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroLeft}>
            <h2 className={styles.heroTitle}>Smart Recruitment.<br />Smarter Candidates.</h2>
            <p className={styles.heroText}>
              Dual-platform employment and assessment system. Help companies hire better candidates AND help candidates prepare for assessments and improve their skills.
            </p>
            <div className={styles.heroCtas}>
              <Link to="/register" className={styles.ctaPrimary}>Get Started <ArrowRightIcon size={16} /></Link>
            </div>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.statItem}>
              <div className={`${styles.statIcon} ${styles.statBlue}`}><TargetIcon size={24} className={styles.statIconInner} /></div>
              <div><div className={styles.statNum}>94%</div><div className={styles.statLabel}>Match Accuracy</div></div>
            </div>
            <div className={styles.statItem}>
              <div className={`${styles.statIcon} ${styles.statIndigo}`}><UsersIcon size={24} className={styles.statIconInner} /></div>
              <div><div className={styles.statNum}>50k+</div><div className={styles.statLabel}>Assessments Taken</div></div>
            </div>
            <div className={styles.statItem}>
              <div className={`${styles.statIcon} ${styles.statViolet}`}><TrendingUpIcon size={24} className={styles.statIconInner} /></div>
              <div><div className={styles.statNum}>68%</div><div className={styles.statLabel}>Faster Hiring</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* Two platforms */}
      <section className={styles.platforms}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Two Platforms. One Ecosystem.</h3>
            <p className={styles.sectionSub}>SmartHire serves both sides of the hiring equation with purpose-built tools.</p>
          </div>
          <div className={styles.platformGrid}>
            <div className={styles.platformCard}>
              <div className={`${styles.pIcon} ${styles.pIconBlue}`}><UsersIcon size={24} className={styles.pIconInner} /></div>
              <h4 className={styles.pTitle}>For Companies</h4>
              <ul className={styles.pList}>
                {["Custom role-based assessments with adaptive testing","Automatic candidate filtering and ranking","Behavioral analytics and integrity monitoring","Real-time hiring analytics dashboard"].map(t => (
                  <li key={t} className={styles.pItem}><CheckCircle2Icon size={20} className={styles.pCheck} /><span>{t}</span></li>
                ))}
              </ul>
              <Link to="/register?role=hr" className={styles.pLink}>Learn more <ArrowRightIcon size={16} /></Link>
            </div>
            <div className={styles.platformCard}>
              <div className={`${styles.pIcon} ${styles.pIconIndigo}`}><TargetIcon size={24} className={styles.pIconInnerIndigo} /></div>
              <h4 className={styles.pTitle}>For Candidates</h4>
              <ul className={styles.pList}>
                {["Practice mode to prepare without pressure","Personalized readiness score and skill gap analysis","Smart recommendations for improvement","Track progress across multiple assessments"].map(t => (
                  <li key={t} className={styles.pItem}><CheckCircle2Icon size={20} className={styles.pCheckIndigo} /><span>{t}</span></li>
                ))}
              </ul>
              <Link to="/register?role=candidate" className={`${styles.pLink} ${styles.pLinkIndigo}`}>Learn more <ArrowRightIcon size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Built for Modern Hiring</h3>
            <p className={styles.sectionSub}>Advanced features that make recruitment smarter and candidate preparation more effective.</p>
          </div>
          <div className={styles.featGrid}>
            <div className={styles.featItem}><ShieldIcon size={32} className={styles.featIcon} /><h4 className={styles.featTitle}>Anti-Cheating Controls</h4><p className={styles.featText}>Tab-switch detection, randomization, and behavioral monitoring ensure assessment integrity.</p></div>
            <div className={styles.featItem}><TargetIcon size={32} className={styles.featIcon} /><h4 className={styles.featTitle}>Adaptive Testing</h4><p className={styles.featText}>Dynamic difficulty adjustment based on candidate performance for more accurate evaluation.</p></div>
            <div className={styles.featItem}><TrendingUpIcon size={32} className={styles.featIcon} /><h4 className={styles.featTitle}>Data-Driven Insights</h4><p className={styles.featText}>Rich analytics on hiring trends, candidate performance, and assessment effectiveness.</p></div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} SmartHire. Built as a graduation project.</p>
      </footer>
    </div>
  );
}
