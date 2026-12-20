# Contributing to Robotics Directory

We appreciate your interest in contributing to Robotics Directory! Every contribution, no matter how big or small, is greatly valued.

## How to Contribute?

### Issues

- Feel free to submit issues regarding:
    - Missing information
    - Requests for new content
    - Corrections or fixes
- Before creating a new issue, please search for existing issues that might be similar.

### Pull Requests

- Before making major changes, please open an issue to discuss what you would like to change.
- Fork the repository and create your branch from `main`.
- Ensure your code adheres to any established code conventions.
- Include tests that demonstrate how the changes work and that they don't break existing functionalities.
- Update the documentation accordingly.
- After making changes, create a Pull Request.
- In the Pull Request, describe the changes you've made and link the related issue(s).

### Changes to the web interface

Consult [Chrome’s Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) for the UI pattern you are changing. Check the feature’s Baseline status and keep the interface usable in browsers that lack support. Prefer native controls and verify keyboard navigation, visible focus, and feedback from dynamic content.

Test the affected pages at desktop and mobile widths using the production build. For example, run `pnpm build` followed by `pnpm exec playwright test tests/e2e/filters-advanced.spec.js tests/e2e/responsive.spec.js` for changes to catalog filters. When changing image loading, check which images appear in the initial viewport and inspect the network requests and Core Web Vitals in a browser.

## Code of Conduct

All contributors are expected to be respectful and considerate, and to help keep
the community welcoming and harassment-free.

## Questions?

If you have any questions or need assistance, do not hesitate to reach out.

Thank you for your contribution to this project!
