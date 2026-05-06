function InsightBox({ insights }) {
  return (
    <div>
      <h3>🧠 Insights</h3>
      {insights.map((i, index) => (
        <p key={index}>• {i}</p>
      ))}
    </div>
  );
}

export default InsightBox;