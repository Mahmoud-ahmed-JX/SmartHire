import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_HOME } from "../constants";
import styles from "./NotFoundPage.module.css";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  function goHome() {
    if (isAuthenticated && user) navigate(ROLE_HOME[user.role]);
    else navigate("/");
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.code}>404</h1>
      <p className={styles.title}>Page not found</p>
      <p className={styles.sub}>The page you are looking for does not exist.</p>
      <button className={styles.btn} onClick={goHome}>Go to home</button>
    </div>
  );
}
