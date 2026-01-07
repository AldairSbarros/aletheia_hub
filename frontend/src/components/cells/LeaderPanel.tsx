export default function LeaderPanel({ disciple }) {
  return (
    <div className="leader-panel">
      <h3>{disciple.name}</h3>
      <p>Nível: {disciple.level}</p>
      <p>Última atividade: {disciple.last_activity}</p>

      <button>
        Pedir Orientação da IA
      </button>
    </div>
  );
}
