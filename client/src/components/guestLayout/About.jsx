import React from 'react';

// Inline styles for basic styling
const styles = {
  container: {
    padding: '20px',
    maxWidth: '800px',
    margin: '0 auto',
    textAlign: 'center',
  },
  header: {
    fontSize: '2rem',
    marginBottom: '20px',
    color: '#2c3e50',
  },
  section: {
    marginBottom: '20px',
    textAlign: 'left',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    marginBottom: '10px',
    color: '#2980b9',
  },
  paragraph: {
    lineHeight: '1.6',
    color: '#34495e',
  },
  list: {
    listStyleType: 'disc',
    marginLeft: '20px',
  },
};

const About = () => {
  return (
    <div style={styles.container}>
      <h1 style={styles.header}>About Career Guidance</h1>
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>What is Career Guidance?</h2>
        <p style={styles.paragraph}>
          Career guidance is a systematic process designed to assist individuals in understanding and planning their career paths. It involves evaluating one's skills, interests, values, and personality traits to make informed decisions about future educational and professional pursuits. Career guidance aims to help individuals achieve career satisfaction and growth by providing personalized advice and resources.
        </p>
      </div>
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Key Features of Career Guidance</h2>
        <ul style={styles.list}>
          <li style={styles.paragraph}>Personalized career assessments to identify strengths, interests, and potential career paths.</li>
          <li style={styles.paragraph}>One-on-one counseling sessions to discuss career goals, educational needs, and job market trends.</li>
          <li style={styles.paragraph}>Resume and cover letter writing assistance to help create effective job application materials.</li>
          <li style={styles.paragraph}>Interview preparation and skills training to improve performance in job interviews.</li>
          <li style={styles.paragraph}>Access to a network of industry professionals and career resources for further guidance.</li>
        </ul>
      </div>
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Benefits of Career Guidance</h2>
        <p style={styles.paragraph}>
          Engaging in career guidance offers several benefits, including:
        </p>
        <ul style={styles.list}>
          <li style={styles.paragraph}>Clarity in career direction, helping individuals set clear and achievable career goals.</li>
          <li style={styles.paragraph}>Enhanced job search strategies, including better networking and job application techniques.</li>
          <li style={styles.paragraph}>Increased self-awareness and confidence in making career decisions.</li>
          <li style={styles.paragraph}>Improved alignment between personal values and professional objectives, leading to greater job satisfaction.</li>
          <li style={styles.paragraph}>Ongoing support and mentorship to navigate career challenges and opportunities.</li>
        </ul>
      </div>
    </div>
  );
};

export default About;
