// 1~5점 버튼 한 줄. 랜덤 평가와 개별 평가가 함께 쓴다.

interface Props {
  disabled?: boolean
  onPick: (score: number) => void
}

export default function ScoreButtons({ disabled, onPick }: Props) {
  return (
    <>
      <div className="scores">
        {[1, 2, 3, 4, 5].map((score) => (
          <button key={score} type="button" className="score-btn" disabled={disabled} onClick={() => onPick(score)}>
            {score}
          </button>
        ))}
      </div>
      <div className="score-ends">
        <span>별로예요</span>
        <span>최고예요</span>
      </div>
    </>
  )
}
