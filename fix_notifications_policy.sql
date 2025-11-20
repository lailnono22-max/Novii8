-- Fix: Add INSERT policy for notifications table
-- This allows users to create notifications for other users

-- Drop existing INSERT policy if it exists
DROP POLICY IF EXISTS "Anyone can create notifications" ON notifications;
DROP POLICY IF EXISTS "Users can create notifications for others" ON notifications;

-- Create new policy that allows authenticated users to create notifications
CREATE POLICY "Users can create notifications for others" ON notifications
  FOR INSERT WITH CHECK (auth.uid() = actor_id);

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ تم إصلاح سياسة الإشعارات بنجاح!';
  RAISE NOTICE '✅ Notifications policy fixed successfully!';
  RAISE NOTICE 'الآن يمكن للمستخدمين إنشاء إشعارات للآخرين';
  RAISE NOTICE 'Now users can create notifications for others';
END $$;
