import React from 'react';
import { motion } from 'framer-motion';
import styles from './ImpactMeter.module.css';

interface ImpactMeterProps {
  title: string;
  impact: number; // 0-100
  description: string;
  color: string; // CSS color value, e.g., '#3B82F6'
}

const ImpactMeter: React.FC<ImpactMeterProps> = ({ title, impact, description, color }) => {
  const displayImpact = Math.min(100, Math.max(0, impact)); // Ensure impact is within 0-100
  const meterWidth = `${displayImpact}%`;

  // Determine sentiment based on impact
  let sentiment: string;
  if (displayImpact >= 80) {
    sentiment = "Get Help";
  } else if (displayImpact >= 60) {
    sentiment = "Needs Attention";
  } else if (displayImpact >= 40) {
    sentiment = "Okay";
  } else if (displayImpact >= 20) {
    sentiment = "Good";
  } else {
    sentiment = "Perfectly Fine";
  }

  return (
    <motion.div
      className={styles.meterContainer}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <h2 className={styles.meterTitle}>{title}</h2>
      <p className={styles.meterDescription}>{description}</p>
      <div className={styles.meterBarBackground}>
        <motion.div
          className={styles.meterBarFill}
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: meterWidth }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        ></motion.div>
        <span className={styles.meterPercentage}>
          {displayImpact}%
        </span>
      </div>
      <p className={styles.meterStatus}>Status: <span className={styles.meterStatus}> {sentiment}</span></p>
    </motion.div>
  );
};

export default ImpactMeter;
