import Layout from "@/components/layout";
import { Heart, MessageCircle, UserPlus, Loader2, Bell, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language-context";
import { getTranslation } from "@/lib/translations";
import { Link } from "wouter";
import { useNotifications, useMarkNotificationAsRead } from "@/hooks/use-data";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { cn } from "@/lib/utils";

export default function Notifications() {
  const { language } = useLanguage();
  const isRTL = language.code === 'ar';
  const t = getTranslation(language.code).notifications;
  const { data: notifications, isLoading } = useNotifications();
  const markAsRead = useMarkNotificationAsRead();

  const handleNotificationClick = (notificationId: string, isRead: boolean) => {
    if (!isRead) {
      markAsRead.mutate(notificationId);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="w-full min-h-screen bg-background p-4 md:p-8 max-w-3xl mx-auto flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const unreadNotifications = notifications?.filter(n => !n.is_read) || [];
  const readNotifications = notifications?.filter(n => n.is_read) || [];

  return (
    <Layout>
      <div className={cn("w-full min-h-screen bg-background max-w-3xl mx-auto", isRTL && "rtl")}>
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="p-4 md:p-6">
            <div className="flex items-center gap-3 mb-2">
              <Bell className="w-7 h-7 text-primary" />
              <h1 className="text-2xl md:text-3xl font-bold">{t.title}</h1>
            </div>
            {(unreadNotifications.length > 0 || readNotifications.length > 0) && (
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? `لديك ${unreadNotifications.length} إشعار جديد` 
                  : `You have ${unreadNotifications.length} new notification${unreadNotifications.length !== 1 ? 's' : ''}`}
              </p>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6">
          {notifications && notifications.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-primary/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Bell className="w-10 h-10 text-primary/50" />
              </div>
              <p className="text-lg font-semibold text-foreground mb-2">
                {isRTL ? 'لا توجد إشعارات' : 'No notifications'}
              </p>
              <p className="text-muted-foreground">
                {isRTL ? 'ستظهر إشعاراتك هنا عندما يتفاعل الآخرون مع محتواك' : "You're all caught up! Check back later for updates."}
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Unread Notifications */}
              {unreadNotifications.length > 0 && (
                <div className="space-y-2">
                  <h2 className="font-bold text-sm uppercase tracking-wide text-primary mb-4 px-2">
                    {isRTL ? '🔔 جديد' : '🔔 New'}
                  </h2>
                  <div className="space-y-1">
                    {unreadNotifications.map((notif) => (
                      <NotificationItem 
                        key={notif.id} 
                        notif={notif} 
                        t={t} 
                        language={language.code}
                        onRead={handleNotificationClick}
                        isRTL={isRTL}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Divider */}
              {unreadNotifications.length > 0 && readNotifications.length > 0 && (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/50" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      {isRTL ? 'سابقاً' : 'Earlier'}
                    </span>
                  </div>
                </div>
              )}

              {/* Read Notifications */}
              {readNotifications.length > 0 && (
                <div className="space-y-2">
                  <h2 className="font-bold text-sm uppercase tracking-wide text-muted-foreground mb-4 px-2">
                    {isRTL ? '📋 الأرشيف' : '📋 Archive'}
                  </h2>
                  <div className="space-y-1">
                    {readNotifications.map((notif) => (
                      <NotificationItem 
                        key={notif.id} 
                        notif={notif} 
                        t={t} 
                        language={language.code}
                        onRead={handleNotificationClick}
                        isRTL={isRTL}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function NotificationItem({ 
  notif, 
  t, 
  language, 
  onRead,
  isRTL
}: { 
  notif: any; 
  t: any; 
  language: string;
  onRead: (id: string, isRead: boolean) => void;
  isRTL: boolean;
}) {
  const actor = notif.actor;
  const timeAgo = formatDistanceToNow(new Date(notif.created_at), { 
    addSuffix: true, 
    locale: language === 'ar' ? ar : undefined 
  });

  const handleClick = () => {
    onRead(notif.id, notif.is_read);
  };

  const getNotificationIcon = (type: string) => {
    const iconProps = "w-4 h-4 text-white fill-white";
    switch (type) {
      case 'like':
        return <Heart className={iconProps} />;
      case 'comment':
        return <MessageCircle className={iconProps} />;
      case 'follow':
        return <UserPlus className={iconProps} />;
      case 'mention':
        return <MessageCircle className={iconProps} />;
      default:
        return <Bell className={iconProps} />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'like':
        return 'bg-red-500';
      case 'comment':
        return 'bg-blue-500';
      case 'follow':
        return 'bg-purple-500';
      case 'mention':
        return 'bg-green-500';
      default:
        return 'bg-primary';
    }
  };

  const getNotificationContent = () => {
    switch (notif.type) {
      case 'like':
        return language === 'ar' ? 'أعجب بمنشورك' : 'liked your post';
      case 'comment':
        return language === 'ar' ? 'علق على منشورك' : 'commented on your post';
      case 'follow':
        return language === 'ar' ? 'بدأ في متابعتك' : 'started following you';
      case 'mention':
        return language === 'ar' ? 'ذكرك في تعليق' : 'mentioned you in a comment';
      default:
        return notif.content || '';
    }
  };

  return (
    <div 
      onClick={handleClick}
      className={cn(
        "group flex items-center justify-between p-3 md:p-4 rounded-xl transition-all duration-200 cursor-pointer",
        "hover:bg-accent/50 hover:shadow-sm",
        !notif.is_read && "bg-primary/5 border border-primary/10 hover:bg-primary/10",
        notif.is_read && "bg-background border border-transparent hover:border-border/50"
      )}
    >
      {/* Left Section */}
      <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
        {/* Unread indicator */}
        {!notif.is_read && (
          <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full" />
        )}
        
        {/* Avatar with Icon */}
        <Link href={`/user?id=${actor?.id}`} className="relative flex-shrink-0 hover:opacity-80 transition-opacity">
          <Avatar className="w-12 h-12 md:w-14 md:h-14 border-2 border-background">
            <AvatarImage src={actor?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${actor?.username}`} />
            <AvatarFallback>{actor?.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
          </Avatar>
          <div className={cn(
            "absolute -bottom-1 -right-1 rounded-full p-1.5 border-2 border-background",
            getNotificationColor(notif.type)
          )}>
            {getNotificationIcon(notif.type)}
          </div>
        </Link>

        {/* Content */}
        <div className={cn("flex-1 min-w-0", isRTL && "text-right")}>
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2 flex-wrap">
              <Link href={`/user?id=${actor?.id}`} className="font-bold text-sm md:text-base hover:opacity-80 transition-opacity truncate">
                {actor?.username || (language === 'ar' ? 'مستخدم' : 'User')}
              </Link>
              <span className="text-foreground/80 text-sm md:text-base leading-tight">
                {getNotificationContent()}
              </span>
            </div>
            <span className="text-xs md:text-sm text-muted-foreground">
              {timeAgo}
            </span>
            {notif.type === 'comment' && notif.content && (
              <p className="text-xs md:text-sm text-muted-foreground mt-1 italic line-clamp-2">
                "{notif.content.substring(0, 80)}{notif.content.length > 80 ? '...' : ''}"
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 md:gap-3 ml-2 md:ml-4 flex-shrink-0">
        {notif.type === 'follow' ? (
          <Button 
            size="sm" 
            className="h-8 px-3 text-xs font-bold hidden md:inline-flex"
          >
            {t.follow_back}
          </Button>
        ) : notif.post_id ? (
          <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg overflow-hidden flex-shrink-0 group-hover:shadow-md transition-shadow" />
        ) : null}
        
        {!notif.is_read && (
          <div className="w-3 h-3 bg-primary rounded-full flex-shrink-0" />
        )}
      </div>
    </div>
  );
}
