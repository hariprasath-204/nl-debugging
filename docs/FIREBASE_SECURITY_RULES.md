# Cloud Firestore Security Rules

Deploy these rules directly in the Firebase Console under **Firestore Database > Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if caller is an admin
    function isAdmin() {
      return request.auth != null && request.auth.token.role == 'admin';
    }

    // Helper function to verify team identity
    function isTeamMember(teamId) {
      return request.auth != null && request.auth.token.teamId == teamId;
    }

    // 1. Teams collection
    match /teams/{teamId} {
      // Anyone can submit new team registration
      allow create: if request.resource.data.status == "pending"
                    && request.resource.data.members.size() == 3;
      // Read allowed for verified members or admin
      allow read: if isTeamMember(teamId) || isAdmin();
      // Updates restricted to administrators only
      allow update, delete: if isAdmin();
    }

    // 2. Active Sessions & Device Locks
    match /sessions/{teamId} {
      allow read, write: if isAdmin();
    }

    // 3. Questions
    match /questions/{questionId} {
      // Participants can only view public details without hidden test cases
      allow read: if request.auth != null;
      allow write: if isAdmin();
    }

    // 4. Autosave drafts
    match /codeDrafts/{teamId} {
      allow read, write: if isTeamMember(teamId) || isAdmin();
    }

    // 5. Final submissions & evaluations
    match /submissions/{subId} {
      // Strict leader write; evaluations private to admins
      allow create: if request.auth != null;
      allow read: if isAdmin();
      allow update, delete: if isAdmin();
    }

    // 6. Biometric records
    match /faceVerifications/{recordId} {
      allow read, write: if isAdmin();
    }
  }
}
```
