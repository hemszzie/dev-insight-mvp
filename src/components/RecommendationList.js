function RecommendationList({ actions }) {
  return (
    <div>
      <h3>✅ Suggested Actions</h3>
      {actions.map((a, index) => (
        <p key={index}>• {a}</p>
      ))}
    </div>
  );
}

export default RecommendationList;