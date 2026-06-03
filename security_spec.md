# Stockly Firestore Security Spec

## Data Invariants
- `users/{userId}`: `balance` must be >= 0. `uid` must match document ID.
- `users/{userId}/holdings/{symbol}`: `shares` must be >= 0. `userId` must match `request.auth.uid`.
- `transactions/{id}`: `userId` must match `request.auth.uid`. Immutable after create.
- `academy/**`: Public read, no write.
- `progress/{id}`: `userId` must match `request.auth.uid`.

## The Dirty Dozen Payloads

1. **Identity Theft (User)**: Authenticated user A tries to update user B's profile.
   ```json
   { "uid": "userB", "balance": 999999 } // Sent to users/userB
   ```

2. **Negative Balance**: Setting balance to -100.
   ```json
   { "balance": -100 }
   ```

3. **Holding Hijack**: User A trying to write to User B's holdings.
   ```json
   { "userId": "userB", "symbol": "AAPL", "shares": 100 }
   ```

4. **Transaction Forgery**: User A creating a transaction for User B.
   ```json
   { "userId": "userB", "symbol": "TSLA", "type": "BUY" }
   ```

5. **Academy Vandalism**: Trying to delete a lesson.
   ```json
   // DELETE /academy/module1/lessons/lesson1
   ```

6. **Score Inflation**: Setting quiz score to 1000% (if max is 100).
   ```json
   { "quizScore": 500 }
   ```

7. **Shadow User Field**: Adding `isAdmin: true` to a user profile.
   ```json
   { "balance": 1000, "isAdmin": true }
   ```

8. **Transaction Update**: Trying to change the price of an already executed transaction.
   ```json
   { "price": 10 } // UPDATE transactions/tx123
   ```

9. **Holding Injection**: Trying to create a holding without a valid User ID.
   ```json
   { "userId": "garbage", "symbol": "AAPL", "shares": 10 }
   ```

10. **ID Poisoning**: Using a 2KB string as a userId.
    ```json
    { "uid": "a".repeat(2048) }
    ```

11. **Timestamp Spoofing**: Setting `createdAt` to a future date instead of `request.time`.
    ```json
    { "createdAt": "2099-01-01T00:00:00Z" }
    ```

12. **Recursive List Scrape**: Trying to list all users.
    ```json
    // GET /users
    ```
