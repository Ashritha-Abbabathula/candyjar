import { useGame } from '../context/GameContext';
import styles from './CandyJar.module.css';

const CandyJar = () => {
    const { candies } = useGame();

    return (
        <div className={styles.container}>
            <div className={styles.jar}>
                <div className={styles.lid}></div>
                <div className={styles.glass}>
                    {candies.map((candy, index) => (
                        <div
                            key={`${candy.id}-${index}`}
                            className={styles.candy}
                            style={{
                                backgroundColor: candy.color,
                                left: `${Math.random() * 60 + 20}%`,
                                bottom: `${index * 15}px`, // Simple stacking logic for prototype
                                animationDelay: `${index * 0.1}s`
                            }}
                        ></div>
                    ))}
                    <div className={styles.reflection}></div>
                </div>
                <div className={styles.base}></div>
            </div>
        </div>
    );
};

export default CandyJar;
