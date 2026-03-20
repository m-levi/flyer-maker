"use client";

import { useState, useRef } from "react";
import { CommentPin, GeneratedFlyer } from "@/lib/types";

export default function FlyerEditor({
  flyer,
  comments,
  onAddComment,
  onRemoveComment,
  onApplyEdits,
  loading,
}: {
  flyer: GeneratedFlyer;
  comments: CommentPin[];
  onAddComment: (comment: CommentPin) => void;
  onRemoveComment: (id: string) => void;
  onApplyEdits: () => void;
  loading: boolean;
}) {
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [pendingPosition, setPendingPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [commentText, setCommentText] = useState("");
  const imageRef = useRef<HTMLDivElement>(null);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAddingComment) return;

    const rect = imageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setPendingPosition({ x, y });
  };

  const submitComment = () => {
    if (!pendingPosition || !commentText.trim()) return;

    onAddComment({
      id: `comment-${Date.now()}`,
      x: pendingPosition.x,
      y: pendingPosition.y,
      text: commentText.trim(),
      resolved: false,
    });

    setPendingPosition(null);
    setCommentText("");
  };

  const unresolvedComments = comments.filter((c) => !c.resolved);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Edit your flyer</h2>
          <p className="mt-1 text-gray-500">
            Click on the flyer to add edit comments, then apply changes
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsAddingComment(!isAddingComment)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${
              isAddingComment
                ? "bg-orange-500 text-white"
                : "text-orange-600 border border-orange-200 hover:bg-orange-50"
            }`}
          >
            {isAddingComment ? "Cancel" : "Add Comment"}
          </button>
          {unresolvedComments.length > 0 && (
            <button
              onClick={onApplyEdits}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {loading ? "Applying..." : `Apply ${unresolvedComments.length} Edit${unresolvedComments.length > 1 ? "s" : ""}`}
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-6">
        {/* Flyer with comment pins */}
        <div className="flex-1">
          <div
            ref={imageRef}
            className={`relative inline-block rounded-xl overflow-hidden shadow-lg ${
              isAddingComment ? "cursor-crosshair" : ""
            }`}
            onClick={handleImageClick}
          >
            <img
              src={flyer.imageData}
              alt="Your flyer"
              className="w-full h-auto"
              draggable={false}
            />

            {/* Existing comment pins */}
            {comments.map((comment, index) => (
              <div
                key={comment.id}
                className="absolute"
                style={{
                  left: `${comment.x}%`,
                  top: `${comment.y}%`,
                  transform: "translate(-50%, -100%)",
                }}
              >
                <div className="relative group">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg cursor-pointer ${
                      comment.resolved ? "bg-green-500" : "bg-orange-500"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                    <div className="bg-gray-900 text-white text-sm rounded-lg px-3 py-2 whitespace-nowrap max-w-xs">
                      {comment.text}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveComment(comment.id);
                        }}
                        className="ml-2 text-red-300 hover:text-red-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Pending comment position */}
            {pendingPosition && (
              <div
                className="absolute"
                style={{
                  left: `${pendingPosition.x}%`,
                  top: `${pendingPosition.y}%`,
                  transform: "translate(-50%, -100%)",
                }}
              >
                <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold animate-bounce shadow-lg">
                  +
                </div>
              </div>
            )}

            {isAddingComment && (
              <div className="absolute inset-0 bg-blue-500/5 pointer-events-none" />
            )}
          </div>
        </div>

        {/* Comments sidebar */}
        <div className="w-72 shrink-0">
          <h3 className="font-semibold text-gray-900 mb-3">
            Comments ({comments.length})
          </h3>

          {/* Pending comment input */}
          {pendingPosition && (
            <div className="mb-4 p-3 bg-blue-50 rounded-xl border border-blue-200">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Describe your edit..."
                rows={2}
                className="w-full px-3 py-2 text-sm rounded-lg border border-blue-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={submitComment}
                  disabled={!commentText.trim()}
                  className="flex-1 px-3 py-1.5 text-sm font-medium bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setPendingPosition(null);
                    setCommentText("");
                  }}
                  className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Comment list */}
          <div className="space-y-2">
            {comments.map((comment, index) => (
              <div
                key={comment.id}
                className={`p-3 rounded-xl border ${
                  comment.resolved
                    ? "bg-green-50 border-green-200"
                    : "bg-white border-gray-200"
                }`}
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${
                      comment.resolved ? "bg-green-500" : "bg-orange-500"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700">{comment.text}</p>
                    <button
                      onClick={() => onRemoveComment(comment.id)}
                      className="text-xs text-red-400 hover:text-red-600 mt-1"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {comments.length === 0 && !pendingPosition && (
              <p className="text-sm text-gray-400 italic">
                Click &quot;Add Comment&quot; then click on the flyer to pin
                your edit request.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
