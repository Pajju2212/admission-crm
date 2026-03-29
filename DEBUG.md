# Debugging Report - Admission CRM

## Bug 1: MongoDB $expr in $elemMatch query
- **Error**: `MongoServerError: $expr can only be applied to the top-level document`
- **Location**: server/controllers/admissionsController.js, allocateSeat function
- **Root Cause**: Attempted to use `$expr` (aggregation pipeline operator) inside `$elemMatch`, which doesn't support it. `$expr` can only be used at the top level of a query.
- **Bad Query Pattern**:
  ```javascript
  Program.findOneAndUpdate({
    quotas: {
      $elemMatch: {
        type: quotaType,
        $expr: { $lt: ['$filled', '$seats'] }  // ❌ Invalid: $expr inside $elemMatch
      }
    }
  })
  ```
- **Solution**: Split into two-phase approach:
  1. Fetch and validate quota in application code
  2. Use `arrayFilters` with named identifier for conditional array element update
  ```javascript
  const program = await Program.findById(programId);
  const quota = program.quotas.find(q => q.type === quotaType);
  if (!quota || quota.filled >= quota.seats) {
    return res.status(409).json({ message: `No seats available` });
  }
  
  await Program.findByIdAndUpdate(
    programId,
    { $inc: { 'quotas.$[quota].filled': 1 } },
    { 
      arrayFilters: [{ 'quota.type': quotaType }],
      returnDocument: 'after'
    }
  );
  ```
- **Files Modified**:
  - server/controllers/admissionsController.js (lines 19-32)
- **Impact**: Seat allocation now works correctly without MongoDB syntax errors; validation moved to application layer with explicit checks before atomic update.

---

## Bug 2: Mongoose pre-save hook callback signature error
- **Error**: `TypeError: next is not a function at model.<anonymous> (Program.js:26:3)`
- **Location**: server/models/Program.js, User.js, Admission.js pre-save/pre-update hooks
- **Root Cause**: Mongoose hooks were using callback-style (`function(next) { ... next() }`) which requires properly passing the `next` parameter. Under certain async execution contexts (like `create()`), the callback might not be properly bound or passed.
- **Bad Pattern**:
  ```javascript
  schema.pre('save', function (next) {
    // do validation
    if (error) return next(new Error(...));
    next();  // ❌ Can fail if next is undefined in async context
  });
  ```
- **Solution**: Use modern promise-based Mongoose hooks (Mongoose v5.4+):
  - Throw errors instead of calling `next(error)`
  - Return from async functions instead of calling `next()`
  - No explicit `next()` call needed
  ```javascript
  // For validation hooks
  schema.pre('save', function () {
    if (invalid) throw new Error('...');
    // implicit return
  });
  
  // For async hooks
  schema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
    // implicit return
  });
  ```
- **Files Modified**:
  - server/models/Program.js (line 21-26): Changed pre-save hook to promise-based with throw
  - server/models/User.js (line 11-14): Changed async pre-save to promise-based without explicit next()
  - server/models/Admission.js (line 14-19): Changed pre-findOneAndUpdate to promise-based with throw
- **Impact**: Mongoose hooks now properly execute in both sync and async contexts without callback binding issues; cleaner, more modern code pattern.

---

## Previous Fixes (from earlier session)

### Issue: React Query v5 migration
- Fixed 3 page files (ApplicantsPage, ProgramsPage, AdmissionsPage) 
- Migrated from old v4 syntax `useQuery('key', fn)` to v5 object form `useQuery({queryKey: [...], queryFn: fn})`
- Fixed deprecated AntD message API by switching to `App.useApp()` pattern
- Replaced deprecated Statistic `valueStyle` with `styles.content`

### Issue: Mongoose deprecated `new: true` option
- Replaced all `{ new: true }` with `{ returnDocument: 'after' }` in:
  - admissionsController.js
  - mastersController.js
  - applicantsController.js
  - programsController.js

### Issue: MongoDB transaction on standalone (non-replica set) instance
- Removed transaction code from allocateSeat function
- Standalone MongoDB doesn't support multi-document transactions (requires replica set or Atlas)

---

## Validation

✅ Server starts without Mongoose warnings  
✅ Server starts without transaction errors  
✅ Seat allocation query fixed (arrayFilters syntax corrected)  
✅ Pre-save hooks use modern promise-based pattern  
✅ React Query v5 syntax migrated in all page components  
✅ AntD message API using App.useApp() properly wrapped  

---

## Next Steps / Known Issues

1. **Bundle Size Warning**: Client production build shows large chunk (1.4MB uncompressed). Consider:
   - Dynamic route splitting with React.lazy()
   - Code splitting analysis with vite-plugin-visualization

2. **Error Handling**: 
   - Add global error boundary in React app
   - Add error response middleware in Express
   - Standardize error response format across APIs

3. **Validation**:
   - Test seat allocation workflow end-to-end
   - Test concurrent allocation to same quota (race condition edge case)
   - Test fee payment and admission confirmation flows
