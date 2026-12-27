# Visual and motion parity

This is a newly authored visual/motion layer for the structural preview. The original website's design, images, typography and exact motion timing have not yet been reproduced.

Implemented: passive scroll listeners with one rAF update, a scroll progress indicator, viewport reveals via IntersectionObserver, bottom CTA docking, staged hero entry, gallery and dialog entry, pointer feedback, reduced-motion overrides, and direct-fragment/focus reveal handling.

The Visual and motion QA workflow measures the original public landing and local preview at 1440×900 and 390×844, without authenticating or opening protected material. It stores preview screenshots and geometry/style metrics. A passing smoke test does not mean pixel equality, exact motion parity, or a guaranteed 60 FPS. The original's copyrighted media and access logic are not included.