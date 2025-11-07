import React from 'react'

const Contact = () => {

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


    return (
        <div style={styles.container}>
            <h1 style={styles.header}>Contact Details</h1>
            <div style={styles.section}>
                <h2 style={styles.sectionTitle}>What is Telenutrition?</h2>
                <p style={styles.paragraph}>
                    Telenutrition is a modern approach to providing nutritional counseling and support through digital platforms.
                    It allows individuals to connect with certified nutritionists and dietitians from the comfort of their own home,
                    using various communication tools such as video calls, phone calls, or chat.
                </p>
            </div>
            <div style={styles.section}>
                <h2 style={styles.sectionTitle}>Key Features</h2>
                <ul style={styles.list}>
                    <li style={styles.paragraph}>Personalized nutritional advice tailored to individual needs.</li>
                    <li style={styles.paragraph}>Convenient and flexible scheduling of consultations.</li>
                    <li style={styles.paragraph}>Access to a wide range of resources and dietary plans.</li>
                    <li style={styles.paragraph}>Continuous support and follow-up from nutrition experts.</li>
                </ul>
            </div>
            <div style={styles.section}>
                <h2 style={styles.sectionTitle}>Benefits of Telenutrition</h2>
                <p style={styles.paragraph}>
                    Telenutrition offers several benefits including:
                </p>
                <ul style={styles.list}>
                    <li style={styles.paragraph}>Increased accessibility to nutrition experts.</li>
                    <li style={styles.paragraph}>Greater flexibility and convenience for busy schedules.</li>
                    <li style={styles.paragraph}>Reduced travel time and associated costs.</li>
                    <li style={styles.paragraph}>Enhanced comfort and privacy during consultations.</li>
                </ul>
            </div>
        </div>
    );

}

export default Contact
