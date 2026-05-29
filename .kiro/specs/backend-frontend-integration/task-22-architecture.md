# Task 22: Notification Toast System Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Application Layer                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                      App.tsx                              │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  AppContent Component                              │  │  │
│  │  │  • Manages screen navigation                       │  │  │
│  │  │  • Listens to Firestore notifications             │  │  │
│  │  │  • Triggers toasts for new notifications          │  │  │
│  │  │  • Tracks unread notification count               │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ uses
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Context Providers                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  ToastProvider (ToastContext.tsx)                        │  │
│  │  • Manages toast queue                                   │  │
│  │  • Provides toast methods (showSuccess, showError, etc.) │  │
│  │  • Handles auto-dismiss timers                           │  │
│  │  • State: toasts[], addToast(), removeToast()           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ consumed by
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      UI Components                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  NotificationToast.tsx                                    │  │
│  │  • Renders toast queue                                    │  │
│  │  • Animated enter/exit                                    │  │
│  │  • Different styles per type                              │  │
│  │  • Manual dismiss button                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  OrderSheet.tsx                                           │  │
│  │  • Triggers success toast on order execution             │  │
│  │  • Triggers error toast on order failure                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Navigation.tsx                                           │  │
│  │  • Displays notification badge                           │  │
│  │  • Shows unread count                                    │  │
│  │  • Pulse animation when unread > 0                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### Trade Confirmation Flow
```
User Action (Swipe to Buy/Sell)
         │
         ▼
OrderSheet.handleOrder()
         │
         ├─► apiClient.buyStock() / sellStock()
         │            │
         │            ▼
         │      Backend API
         │            │
         │            ├─► Execute Trade
         │            │
         │            └─► Create Notification in Firestore
         │
         ├─► Success?
         │    ├─ Yes ─► showSuccess("Order Executed", "...")
         │    │                    │
         │    │                    ▼
         │    │            ToastContext.addToast()
         │    │                    │
         │    │                    ▼
         │    │            NotificationToast renders
         │    │                    │
         │    │                    ▼
         │    │            Auto-dismiss after 5s
         │    │
         │    └─ No ──► showError("Order Failed", "...")
         │                       │
         │                       ▼
         │               ToastContext.addToast()
         │                       │
         │                       ▼
         │               NotificationToast renders
         │
         └─► Close OrderSheet
```

### Price Alert Trigger Flow
```
Backend Price Monitor
         │
         ▼
Price Alert Triggered
         │
         ▼
Create Notification in Firestore
         │
         ▼
Firestore onSnapshot (App.tsx)
         │
         ▼
Detect new notification (type: 'added')
         │
         ▼
Check notification.type
         │
         ├─ PRICE_ALERT ─► showWarning(title, message)
         │
         ├─ ORDER ────────► showSuccess(title, message)
         │
         ├─ IPO ──────────► showInfo(title, message)
         │
         └─ SYSTEM ───────► showInfo(title, message)
                              │
                              ▼
                      ToastContext.addToast()
                              │
                              ▼
                      NotificationToast renders
                              │
                              ▼
                      Auto-dismiss after 5s
```

### Notification Badge Flow
```
Firestore onSnapshot (App.tsx)
         │
         ▼
Query notifications where userId == currentUser
         │
         ▼
Filter unread notifications
         │
         ▼
Count unread
         │
         ▼
setUnreadCount(count)
         │
         ▼
Pass to Header component
         │
         ▼
Navigation.Header renders badge
         │
         ├─ count > 0 ─► Show pulsing dot
         │
         └─ count = 0 ─► Hide badge
```

## Component Hierarchy

```
App (ErrorBoundary)
 └─ AuthProvider
     └─ ErrorBoundary
         └─ PriceProvider
             └─ ToastProvider
                 ├─ AppContent
                 │   ├─ Header (with unreadCount)
                 │   │   └─ Bell icon with badge
                 │   │
                 │   ├─ Main content
                 │   │   ├─ Home
                 │   │   ├─ Markets
                 │   │   ├─ Portfolio
                 │   │   ├─ OrderSheet (uses useToast)
                 │   │   └─ ... other screens
                 │   │
                 │   └─ BottomNav
                 │
                 └─ NotificationToast (global)
                     └─ ToastItem (for each toast)
                         ├─ Icon (based on type)
                         ├─ Title
                         ├─ Message
                         └─ Close button
```

## State Management

### ToastContext State
```typescript
interface ToastContextType {
  toasts: Toast[];              // Array of active toasts
  addToast: (toast) => void;    // Add new toast to queue
  removeToast: (id) => void;    // Remove toast by id
  showSuccess: (title, msg) => void;
  showError: (title, msg) => void;
  showInfo: (title, msg) => void;
  showWarning: (title, msg) => void;
}
```

### Toast Object
```typescript
interface Toast {
  id: string;                   // Unique identifier
  title: string;                // Toast title
  message: string;              // Toast message
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;            // Auto-dismiss duration (default: 5000ms)
}
```

### App State
```typescript
const [unreadCount, setUnreadCount] = useState(0);  // Notification badge count
```

## Event Listeners

### Firestore Notification Listener
```typescript
// In App.tsx
useEffect(() => {
  if (!user) return;

  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', user.uid),
    orderBy('timestamp', 'desc'),
    limit(50)
  );

  let isFirstLoad = true;
  const unsubscribe = onSnapshot(q, (snapshot) => {
    // Update unread count
    const unread = snapshot.docs.filter(doc => !doc.data().read).length;
    setUnreadCount(unread);

    // Show toasts for new notifications (skip first load)
    if (!isFirstLoad) {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const notification = change.doc.data();
          // Show appropriate toast based on type
        }
      });
    }
    isFirstLoad = false;
  });

  return () => unsubscribe();
}, [user]);
```

## Toast Types and Visual Styles

| Type    | Color  | Icon          | Use Case                    |
|---------|--------|---------------|-----------------------------|
| Success | Green  | CheckCircle2  | Order executed, success ops |
| Error   | Red    | XCircle       | Order failed, errors        |
| Warning | Yellow | AlertTriangle | Price alerts triggered      |
| Info    | Blue   | Info          | IPO updates, system msgs    |

## Animation Specifications

### Toast Enter Animation
- Initial: `opacity: 0, y: -20, scale: 0.95`
- Animate: `opacity: 1, y: 0, scale: 1`
- Transition: Spring physics (stiffness: 500, damping: 30)

### Toast Exit Animation
- Exit: `opacity: 0, x: 100, scale: 0.95`
- Transition: Spring physics

### Badge Pulse Animation
- CSS: `animate-pulse`
- Glow: `shadow-[0_0_8px_rgba(0,255,65,0.5)]`

## Performance Optimizations

1. **Firestore Query Limit**: Only fetch 50 most recent notifications
2. **First Load Skip**: Don't show toasts for existing notifications
3. **Auto-dismiss**: Prevent toast accumulation
4. **useCallback**: Memoize toast methods
5. **AnimatePresence**: Efficient enter/exit animations
6. **Layout Animations**: GPU-accelerated transforms

## Error Handling

1. **API Errors**: Caught in OrderSheet, displayed as error toast
2. **Firestore Errors**: Logged to console, don't crash app
3. **Invalid Data**: Validated before showing toast
4. **Network Errors**: Handled by API client, shown as error toast

## Testing Strategy

### Unit Tests
- Toast rendering for each type
- Auto-dismiss functionality
- Manual dismiss functionality
- Multiple toast queue management

### Integration Tests
- Order execution → toast display
- Firestore notification → toast display
- Badge count updates

### Manual Tests
- Visual appearance on different screen sizes
- Animation smoothness
- Toast stacking behavior
- Badge visibility

## Future Enhancements

1. **Toast Actions**: Add action buttons to toasts
2. **Toast Sounds**: Audio feedback for different types
3. **Toast History**: View dismissed toasts
4. **User Preferences**: Customize duration, position
5. **Toast Grouping**: Combine similar notifications
6. **Priority Levels**: Important toasts stay longer
7. **Rich Content**: Images, progress bars in toasts
