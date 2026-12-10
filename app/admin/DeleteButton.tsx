"use client";
export default function DeleteButton() {
  return (
    <button
      className="link danger"
      onClick={(e) => { if (!confirm("이 글을 삭제할까요?")) e.preventDefault(); }}
    >
      삭제
    </button>
  );
}
