# Data and permissions

The schema is attend's. Any change needs approval.

## Roles
| Action | Admin | Head teacher | Teacher | Parent | Pupil |
|---|---|---|---|---|---|
| Manage users and classes | yes | no | no | no | no |
| Take or edit register | yes | no | own classes | no | no |
| Enter marks | no | no | own classes | no | no |
| See attendance and marks | all | all | own classes | own children | self |
| Post notices | yes | yes | own classes | no | no |
| Excuse notes | approve | view | no | submit for own child | no |

Super admin adds schools and first admins, with no pupil record browsing.

## Rules
- One account can hold several roles (a teacher who is a parent). Check the active role on each request.
- A teacher's edit to their own child's marks must be visible to the head teacher in the audit log.
- Both parents see the same view unless the school restricts one.
- Every permission check happens on the server.
- Excuse attachments and resources are stored per school and served only after a permission check.
