FILTERIUM
Master Project Specification — Complete uBlock Origin Modernization, Expansion & Maintenance
1. PROJECT IDENTITY
Project name: Filterium
Project type: Independent open-source fork of uBlock Origin.
Primary platform: Chromium-based browsers.
Primary extension architecture: Full Chromium Manifest V2 implementation.
Upstream project: uBlock Origin.
Upstream developer: Raymond Hill (gorhill).
License: GPL-3.0, preserving all applicable upstream licensing obligations.
Filterium is an independently developed fork of uBlock Origin. It must retain the original uBlock Origin filtering engine and functionality while introducing a significantly improved user experience, additional optional filtering capabilities, better organization, and original features.
Filterium must have its own identity, branding, documentation, and user interface.
It must never pretend to be the official uBlock Origin project.

2. THE MOST IMPORTANT REQUIREMENT: UPSTREAM VERSION MANAGEMENT
This is a critical part of the project.
Filterium must always be based on the latest stable, officially released version of the full uBlock Origin Chromium extension.
It must NOT accidentally use:
Beta releases.
Development builds.
Experimental builds.
Unreleased commits.
uBlock Origin Lite.
Manifest V3 ports.
Unrelated forks.
Firefox-specific builds as the Chromium source.
The intended upstream repository is:
https://github.com/gorhill/uBlock
Stable upstream requirement
Before starting development or performing an upstream update:
Inspect the official upstream repository.
Identify the latest officially released stable version.
Check official release information.
Identify the corresponding stable release tag and commit.
Confirm that the source is the full Chromium Manifest V2 implementation.
Record the exact upstream version and commit used by Filterium.
Do not determine stability based merely on which branch or commit has the newest timestamp.
Do not assume that the latest commit is the latest stable release.
If the latest stable version cannot be verified, stop and explain the uncertainty instead of guessing.
Maintain an upstream version record
Create and maintain a project document:
UPSTREAM.md
It should contain:
Upstream repository URL.
Upstream project name.
Upstream version.
Stable release tag.
Exact upstream commit hash.
Date last synchronized.
Summary of upstream changes incorporated.
Summary of Filterium-specific changes.
Any upstream changes deliberately not incorporated, with reasons.
Also maintain a clear separation between:
Original upstream functionality.
Filterium-specific modifications.
Filterium-specific additions.
This separation is essential for future updates.

3. SPECIAL CODEX COMMAND: UPDATE
When I explicitly tell you:
UPDATE
You must interpret this as a request to update Filterium to the latest stable upstream uBlock Origin version.
This command is extremely important.
Do not interpret it as simply updating filter lists, dependencies, documentation, or the extension version.
It means updating the underlying Filterium codebase against the latest stable upstream uBlock Origin release.
UPDATE PROCEDURE
Step 1 — Inspect the current project
Before changing anything:
Inspect the current Git status.
Identify uncommitted modifications.
Identify the current upstream version.
Identify the current upstream commit.
Identify all Filterium-specific modifications.
Identify existing custom features.
Identify any changes that might conflict with upstream.
Never overwrite uncommitted work.
Never discard user changes.
Step 2 — Find the latest stable upstream release
Inspect:
https://github.com/gorhill/uBlock
Find the latest official stable release.
Verify the release and its corresponding source code.
Do not use a beta release.
Do not use a random newer commit from the development branch.
Step 3 — Compare upstream changes
Compare the current upstream base against the newly released stable version.
Identify:
Bug fixes.
Security fixes.
Filtering engine changes.
Filter-list changes.
Browser compatibility changes.
UI changes.
Performance improvements.
Changes to internal APIs.
Removed functionality.
Added functionality.
Changes that affect Filterium-specific features.
Produce an understandable summary.
Step 4 — Merge upstream changes
Carefully incorporate the new upstream release.
Preserve all Filterium-specific features, including:
Modern popup.
Classic popup.
UI switching.
Appearance customization.
Filter-list explorer.
Additional filter lists.
Improved logger.
Protection profiles.
Website compatibility assistant.
Filter explanations.
Backup and restore.
Statistics dashboard.
Keyboard shortcuts.
Independent branding.
Documentation.
Any other completed Filterium-specific functionality.
Do not blindly overwrite entire directories.
Do not blindly replace files containing Filterium modifications.
Resolve conflicts carefully.
If a conflict could compromise the original filtering engine or a Filterium feature, explain the issue before making a potentially destructive decision.
Step 5 — Revalidate everything
After incorporating upstream changes:
Verify the original filtering engine.
Verify the modern interface.
Verify the classic interface.
Verify switching in both directions.
Verify settings persistence.
Verify filter-list management.
Verify custom rules.
Verify the logger.
Verify all completed Filterium features.
Verify Chromium MV2 compatibility.
Run existing tests.
Build the extension.
Test critical functionality.
Step 6 — Update project documentation
Update:
UPSTREAM.md
README.
Version information.
Changelog.
Compatibility information.
Relevant documentation.
Record the exact new upstream version and commit.
Step 7 — Report the update
Provide:
Previous upstream version.
New upstream version.
Upstream release date.
Changes incorporated.
Conflicts resolved.
Filterium features preserved.
Tests performed.
Tests that failed or could not be performed.
Remaining issues.
Never claim that an update is successful if the extension has not been built and tested.
UPDATE SAFETY RULES
Never silently discard Filterium-specific changes.
Never downgrade to an older stable release without explicit approval.
Never switch to beta.
Never change from Manifest V2 to Manifest V3.
Never replace the filtering engine with another implementation.
Never remove Filterium branding.
Never remove upstream attribution.
Never claim that an untested build works.
Never overwrite the user’s work without permission.
If an update is too complicated to merge safely, stop and explain the problem.

4. COMPLETE UPSTREAM FUNCTIONALITY PRESERVATION
Filterium must retain the full functionality of uBlock Origin.
This is more important than any new feature.
Do not treat uBlock Origin as merely an advertisement-blocking extension.
Preserve all existing functionality, including applicable features involving:
Network filtering.
Static filtering.
Dynamic filtering.
Cosmetic filtering.
Procedural cosmetic filtering.
Scriptlets.
Redirect resources.
User filter rules.
User dynamic rules.
Trusted sites.
Advanced mode.
Filter-list subscriptions.
Custom filter lists.
Element picker.
Element zapper.
Logger.
DOM inspector.
Dashboard.
Settings.
Import and export.
Context menus.
Existing keyboard shortcuts.
Existing advanced configuration options.
Existing browser integration.
This list is not exhaustive.
Inspect the actual upstream source and preserve every existing feature, including features not listed here.
Do not remove an original feature simply because Filterium introduces a redesigned replacement.
The original uBO functionality must remain available.
The classic interface must provide access to the original experience.
The modern interface must provide access to equivalent functionality wherever practical.

5. PHASE 1 — REPOSITORY INSPECTION AND ARCHITECTURE
Inspect the entire repository.
Identify:
Original upstream code.
Filterium-specific modifications.
Popup architecture.
Dashboard architecture.
Background processes.
Filtering engine.
Storage systems.
Messaging systems.
Filter-list management.
Logger.
Build system.
Packaging process.
Tests.
Browser compatibility.
Existing documentation.
Licensing.
Pay particular attention to the fact that Filterium currently has a redesigned popup but many controls are not yet connected.
Do not confuse visual completion with functional completion.
Produce a detailed architecture report and implementation plan.

6. PHASE 2 — MODERN POPUP
Create a completely redesigned popup.
Design goals:
Modern.
Clean.
Professional.
Lightweight.
Responsive.
Easy to understand.
Visually consistent.
Accessible.
Suitable for both experienced and inexperienced users.
Include:
Protection toggle.
Current website information.
Protection status.
Blocked request statistics.
Allowed request statistics.
Blocking percentage.
Settings shortcut.
Logger shortcut.
Dashboard shortcut.
Advanced controls.
Clear navigation.
Use real information from the existing uBO engine.
Do not create fake statistics or nonfunctional buttons.
Classic UI switch
Provide two interface modes:
Filterium Modern.
Original uBlock Origin interface.
Requirements:
Switching must work in both directions.
Selection must persist after restarting the browser.
Switching must not reset user settings.
Switching must not alter filtering behavior.
Both interfaces must share the same underlying filtering engine and configuration.
Users must be able to return to the original interface at any time.
Test both directions thoroughly.

7. PHASE 3 — APPEARANCE CUSTOMIZATION
Create a complete appearance section.
Include:
Dark mode.
Light mode.
System theme.
Accent colors.
Compact layout.
Comfortable layout.
Adjustable interface density.
Optional animations.
Consistent icons.
Customizable visual preferences.
Remember preferences.
Appearance changes must not affect filtering.

8. PHASE 4 — ADVANCED FILTER LIST EXPLORER
Build an improved filter-list management system.
Preserve the original uBO subscription system.
Support:
Original uBO lists.
Optional additional lists.
Custom list URLs.
Manual updates.
Automatic updates according to existing uBO behavior.
Update status.
Last successful update.
Filter counts where available.
List descriptions.
Source attribution.
Enable and disable controls.
Default restoration.
Compatibility warnings.
Categories:
Advertisements.
Privacy.
Tracking.
Annoyances.
Cookie notices.
Social media.
Website annoyances.
Security-related filtering.
Regional filtering.
Custom lists.
IMPORTANT: FILTER LIST DEDUPLICATION
This is a major Filterium feature.
I want additional filter lists that complement the original uBO lists.
I do not want Filterium to simply enable multiple lists containing the same filters and targeting the same websites.
The goal is to expand coverage while minimizing unnecessary duplication.
Implement a careful overlap analysis system.
It should examine available filter-list data and identify:
Identical filter rules.
Highly similar rules.
Duplicate domains or hostnames where reliably identifiable.
Overlapping list coverage.
Potential conflicts.
Lists that appear to offer substantially different coverage.
Do not assume that two rules are equivalent merely because they mention the same domain.
Filter rules can have different contexts, exceptions, resource types, and behaviors.
Use appropriate parsing and analysis rather than simple text matching wherever possible.
Provide useful overlap reports.
For each optional list, show:
What it adds.
What it overlaps with.
Which existing lists it complements.
Potential conflicts.
Source.
Last update.
Available filter count.
Do not automatically rewrite, remove, or merge third-party filter rules.
Do not modify upstream lists.
Do not claim that a list has zero overlap unless this has actually been verified.
If exact overlap cannot be established, describe it as an estimate.
Only include legitimate, accessible, maintained filter lists.
Verify list sources and licenses where applicable.
Do not invent filter lists or their capabilities.
Make all additional lists optional and user-controlled.

9. PHASE 5 — IMPROVED LOGGER
Modernize the logger without removing its existing functionality.
Include:
Search.
Domain filtering.
Request-type filtering.
Blocked/allowed/modified filters.
Sorting.
Grouping.
Detailed request inspection.
Responsible filter information where available.
Filter-list attribution where available.
Copying request information.
Readable filter syntax.
Advanced inspection.
Preserve original logger capabilities.

10. PHASE 6 — PROTECTION PROFILES
Create optional profiles:
Balanced.
Strict.
Minimal.
Custom.
Allow:
Creating profiles.
Editing profiles.
Duplicating profiles.
Renaming profiles.
Switching profiles.
Restoring defaults.
Viewing exactly what a profile changes.
Never silently change unrelated settings.
Clearly explain possible compatibility tradeoffs.

11. PHASE 7 — WEBSITE COMPATIBILITY ASSISTANT
Create an assistant for troubleshooting websites.
It should help users understand:
Relevant blocked requests.
Potentially problematic rules.
Applicable user rules.
Relevant filter lists.
Possible compatibility issues.
Provide reversible troubleshooting options.
Never automatically disable protection.
Never silently trust a website.
Require user confirmation before changing rules.

12. PHASE 8 — FILTER EXPLANATIONS
Make filtering decisions understandable.
Where the original engine provides the information, explain:
What was blocked.
Which domain was involved.
Request type.
Responsible rule.
Responsible list.
Why the rule applied.
Allow inspection of the original filter syntax.
Never fabricate explanations.

13. PHASE 9 — BACKUP AND RESTORE
Include:
Export.
Import.
Configuration validation.
Selective backup.
Restore.
Preview of changes.
Confirmation before overwriting existing configuration.
Preserve compatibility with existing uBO formats wherever possible.
Do not include browsing history or unrelated private data.

14. PHASE 10 — STATISTICS DASHBOARD
Create an attractive dashboard with real available information.
Include:
Blocked requests.
Allowed requests.
Current-site statistics.
Available historical statistics.
Blocking percentage.
Filter-list update information.
Use clean graphs and readable summaries.
No telemetry.
No external analytics.
No fabricated historical data.

15. PHASE 11 — KEYBOARD SHORTCUTS
Provide configurable shortcuts where supported.
Potential actions:
Open popup.
Open dashboard.
Open logger.
Toggle current-site protection.
Avoid unnecessary conflicts with browser shortcuts.

16. PHASE 12 — FILTERIUM BRANDING AND ATTRIBUTION
Filterium must have a completely independent visual identity.
Create:
Filterium name.
Filterium logo.
Extension icons.
Modern popup branding.
Dashboard branding.
Settings branding.
Documentation.
README.
Changelog.
About page.
Do not use uBlock Origin’s original branding in a way that makes Filterium appear official.
FULL CREDIT AND ATTRIBUTION
I want Filterium to give substantial and visible credit to the original project.
Credit:
uBlock Origin.
Raymond Hill (gorhill).
All applicable original authors.
Contributors.
Third-party filter-list authors.
Other upstream contributors.
Preserve existing copyright notices and license information.
Include an About section explaining that Filterium is an independent fork based on uBlock Origin.
Include links to:
Original uBlock Origin repository.
Original license.
Upstream contributors.
Relevant third-party filter-list sources.
Do not remove original attribution.
Do not claim ownership of upstream code.
Clearly distinguish original uBO functionality from Filterium-specific additions.
Comply with GPL-3.0.

17. PHASE 13 — PRIVACY AND PERFORMANCE
Non-negotiable requirements:
No telemetry.
No tracking.
No advertising.
No accounts.
No cloud synchronization.
No external analytics.
No collection of browsing history.
No unnecessary network requests.
No unnecessary background processes.
No unnecessary dependencies.
Keep functionality local wherever possible.
Preserve uBO’s efficient filtering architecture.
Do not sacrifice performance for visual effects.
Keep memory and CPU consumption low.

18. PHASE 14 — TESTING AND QUALITY ASSURANCE
Test all original and new functionality.
Verify:
Original blocking works.
Original filtering rules work.
Existing settings work.
Custom rules work.
Filter subscriptions work.
Logger works.
Element picker works.
Element zapper works.
Advanced mode works.
Modern popup works.
Classic popup works.
Switching works in both directions.
Preferences persist.
Filter-list explorer works.
Additional lists work.
Deduplication analysis works.
Protection profiles work.
Compatibility assistant works.
Backup and restore work.
Statistics are accurate.
No serious console errors.
No broken controls.
No unexpected permissions.
No significant performance regression.
Test the extension in compatible Chromium browsers.
Maintain an accurate record of tested and untested functionality.

19. FUTURE PROJECT — FILTERIUM FIREFOX EDITION
After the Chromium edition is sufficiently mature, I want a separate Firefox extension.
This is a future development goal, not a reason to compromise the Chromium implementation.
The Firefox edition should:
Be based on the full upstream uBlock Origin Firefox implementation.
Use the latest stable upstream release.
Preserve Firefox-specific uBO capabilities.
Retain Filterium branding.
Have a modern interface.
Include the classic interface option.
Support the Filterium-specific improvements where technically compatible.
Have its own build and testing process.
The Firefox edition may include additional features that are possible because Firefox supports different extension APIs and capabilities.
Do not simply copy the Chromium extension into Firefox.
Do not assume that all Chromium APIs or implementation details work in Firefox.
Do not remove Firefox-specific upstream capabilities.
Maintain separate platform-specific code where necessary.
The long-term goal is to have two high-quality editions:
Filterium Chromium.
Filterium Firefox.
Both should share a consistent identity and user experience while respecting their respective browser architectures.

20. DEVELOPMENT RULES
These rules apply throughout the project.
Preserve the original uBO filtering engine.
Preserve all original functionality.
Never remove advanced functionality to simplify the interface.
Keep the modern and classic interfaces synchronized with the same configuration.
Make every visible control functional.
Never invent data.
Never silently modify user settings.
Never automatically enable aggressive filters.
Never introduce telemetry.
Keep the project lightweight.
Avoid unnecessary dependencies.
Keep code modular.
Keep changes maintainable.
Preserve GPL-3.0 obligations.
Preserve original copyright notices.
Maintain full upstream attribution.
Keep Chromium MV2 as the primary target.
Never accidentally use a beta upstream version.
Never perform an upstream update without inspecting conflicts.
Never discard Filterium-specific work during an update.
Document important changes.
Test features before declaring them complete.

21. DEVELOPMENT WORKFLOW
Implement the project incrementally.
For every phase:
Inspect existing code.
Identify relevant files.
Explain the planned changes.
Implement the feature.
Test the implementation.
Fix regressions.
Update documentation.
Report completion accurately.
Keep the extension buildable throughout development.
Do not mark a phase complete simply because the interface looks finished.
A feature is complete only when its actual functionality works.
Maintain a project progress document:
PROJECT_STATUS.md
Track:
Completed phases.
In-progress phases.
Incomplete functionality.
Known bugs.
Testing status.
Current upstream version.
Next tasks.
Also maintain:
CHANGELOG.md
Record meaningful Filterium changes.

22. CURRENT PROJECT STATE
This project is already underway.
Phase 1 and Phase 2 have been completed according to the current development progress.
The current implementation has:
A working blocking engine.
A redesigned popup.
A working modern interface.
A classic interface option.
A Chromium development folder.
A CRX package.
However, the classic interface switching is currently incomplete because switching back to the modern interface does not work correctly.
Many controls and other features are not functional yet.
The current implementation also accidentally started from a newer uBlock Origin beta rather than the intended latest stable release.
This must be corrected carefully.
Before continuing:
Inspect the actual current repository.
Determine the exact upstream version and commit.
Identify whether it is a beta or stable release.
Compare it with the latest official stable full Chromium MV2 release.
Determine the safest way to move to the correct stable baseline.
Preserve the working Filterium popup and all existing modifications.
Fix the bidirectional interface switch.
Verify that the blocking engine still works.
Do not discard the current work.
Do not blindly replace the repository.
After resolving the baseline, continue with the remaining phases.

23. FINAL VISION
Filterium should become a complete, independent, highly polished modernization of uBlock Origin.
It should combine:
The original full uBlock Origin filtering engine.
The latest stable upstream foundation.
A beautiful modern popup.
The original classic interface.
A complete redesigned dashboard.
Modernized settings.
Additional optional filter lists.
Intelligent filter-list overlap analysis.
Improved logger.
Protection profiles.
Website compatibility assistance.
Filter explanations.
Backup and restore.
Statistics.
Keyboard shortcuts.
Independent branding.
Full upstream credit.
Strong privacy.
Excellent performance.
Future Chromium and Firefox editions.
The original uBO experience must remain accessible.
The modern experience must be significantly better organized and easier to use.
Filterium must remain transparent, user-controlled, lightweight, and reliable.
The ultimate principle: Everything that uBlock Origin can do should remain available in Filterium, while Filterium adds its own improvements without compromising what made uBlock Origin excellent.
Start by inspecting the current project state and resolving the stable upstream baseline. Do not blindly restart the project or overwrite existing work.
