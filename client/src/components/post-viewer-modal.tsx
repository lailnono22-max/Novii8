import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Heart, MessageCircle, Share2, Bookmark, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Link } from "wouter";
import { VerifiedBadge } from "@/components/ui/verified-badge";
import { useToggleLike, useToggleSave } from "@/hooks/use-data";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import type { Post } from "@/lib/api";

interface PostViewerModalProps {
  post: Post | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isRTL?: boolean;
}

export function PostViewerModal({ post, open, onOpenChange, isRTL }: PostViewerModalProps) {
  const [isDoubleTapLiked, setIsDoubleTapLiked] = useState(false);
  const toggleLike = useToggleLike();
  const toggleSave = useToggleSave();

  if (!post) return null;

  const handleLike = () => {
    toggleLike.mutate(post.id);
  };

  const handleSave = () => {
    toggleSave.mutate(post.id);
  };

  const handleDoubleTap = () => {
    if (!post.is_liked) {
      toggleLike.mutate(post.id);
    }
    setIsDoubleTapLiked(true);
    setTimeout(() => setIsDoubleTapLiked(false), 1000);
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: ar });
    } catch {
      return dateString;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-w-4xl w-full h-[90vh] p-0 border-0 rounded-none md:rounded-2xl", isRTL && "rtl")}>
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-4 right-4 z-50 p-1 hover:bg-muted rounded-full transition-colors md:hidden"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex h-full flex-col md:flex-row overflow-hidden">
          {/* Image Section */}
          <div 
            className="w-full md:w-2/3 bg-black flex items-center justify-center relative group cursor-pointer"
            onDoubleClick={handleDoubleTap}
          >
            <img
              src={post.image_url || "https://via.placeholder.com/600x600?text=No+Image"}
              alt="Post"
              className="max-h-full max-w-full object-contain"
            />

            {/* Heart Animation */}
            <div
              className={cn(
                "absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300",
                isDoubleTapLiked ? "opacity-100" : "opacity-0"
              )}
            >
              <Heart className="w-24 h-24 text-white fill-white animate-bounce drop-shadow-2xl" />
            </div>
          </div>

          {/* Details Section */}
          <div className="w-full md:w-1/3 bg-background flex flex-col border-l border-border">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <Link href={`/user?id=${post.user_id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <Avatar className="w-10 h-10 border border-border/50">
                  <AvatarImage src={post.profile?.avatar_url || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + post.user_id} />
                  <AvatarFallback>{post.profile?.username?.[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col leading-tight">
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-sm">{post.profile?.username}</span>
                    {post.profile?.is_verified && <VerifiedBadge size="sm" />}
                  </div>
                </div>
              </Link>
            </div>

            {/* Caption & Comments Section */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* User Info & Caption */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Link href={`/user?id=${post.user_id}`} className="font-bold text-sm hover:opacity-80 transition-opacity">
                    {post.profile?.username}
                  </Link>
                  <span className="text-sm text-foreground/80">{post.caption}</span>
                </div>
                <span className="text-xs text-muted-foreground">{formatTime(post.created_at)}</span>
              </div>

              {/* Likes Count */}
              <div className="text-sm font-bold">
                {post.likes_count.toLocaleString()} {isRTL ? "إعجاب" : "likes"}
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-border space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleLike}
                    className="group focus:outline-none hover:opacity-70 transition-opacity"
                  >
                    <Heart
                      className={cn(
                        "w-6 h-6 transition-all duration-200",
                        post.is_liked ? "fill-destructive text-destructive" : "text-foreground"
                      )}
                    />
                  </button>

                  <button className="group focus:outline-none hover:opacity-70 transition-opacity text-foreground">
                    <MessageCircle className="w-6 h-6 -rotate-90" />
                  </button>

                  <button className="group focus:outline-none hover:opacity-70 transition-opacity text-foreground">
                    <Share2 className="w-6 h-6" />
                  </button>
                </div>

                <button
                  onClick={handleSave}
                  className="group focus:outline-none hover:opacity-70 transition-opacity"
                >
                  <Bookmark
                    className={cn(
                      "w-6 h-6 transition-all duration-200",
                      post.is_saved ? "fill-foreground text-foreground" : "text-foreground"
                    )}
                  />
                </button>
              </div>

              {post.comments_count > 0 && (
                <button className="text-muted-foreground text-sm font-medium hover:text-foreground transition-colors w-full text-left">
                  {isRTL ? "عرض جميع التعليقات" : "View all comments"} ({post.comments_count})
                </button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
