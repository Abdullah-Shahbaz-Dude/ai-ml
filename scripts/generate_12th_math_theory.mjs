import fs from "node:fs/promises";
import path from "node:path";

const BASE_DIR = path.join(process.cwd(), "content", "academy", "12th", "math");

const CHAPTERS = [
  {
    folder: "01-graphical-representation-of-functions",
    lessons: [
      {
        slug: "1-1-graphical-representation-of-functions",
        title: "1.1 Graphical Representation of Functions",
        description: "Graphing polynomial and factorized quadratic functions, finding intercepts, axis of symmetry, and vertex form.",
        order: 1,
        content: `## Introduction

The graphical representation of a function provides visual insight into its behavior, zeros, extrema, and rates of growth. In higher mathematics, graphing serves as an indispensable bridge connecting abstract algebraic equations with tangible geometric shapes.

## 1.1 Graphs of Quadratic and Factorized Functions

A quadratic function is a second-degree polynomial of the general form:

$$
f(x) = ax^2 + bx + c, \\quad a \\neq 0
$$

When a quadratic expression can be factored into linear terms:

$$
y = a(x - r_1)(x - r_2)
$$

the values $x = r_1$ and $x = r_2$ correspond directly to the **$x$-intercepts** (roots or zeros) of the parabola.

### 1.1.1 Finding Key Features of Parabolas

1. **Orientation (Concavity):**
   - If $a > 0$, the parabola opens upward and possesses a minimum at its vertex.
   - If $a < 0$, the parabola opens downward and possesses a maximum at its vertex.

2. **$x$-Intercepts:** Set $y = 0$ and solve for $x$:
   $$
   a(x - r_1)(x - r_2) = 0 \\implies x = r_1, \\quad x = r_2
   $$

3. **Axis of Symmetry:** By symmetry, the vertical line passing through the midpoint of the intercepts is:
   $$
   x = \\frac{r_1 + r_2}{2} = -\\frac{b}{2a}
   $$

4. **Vertex Coordinates:** The vertex $V(h, k)$ lies on the axis of symmetry:
   $$
   h = \\frac{r_1 + r_2}{2}, \\quad k = f(h)
   $$

5. **$y$-Intercept:** Set $x = 0$:
   $$
   y = f(0) = a(-r_1)(-r_2) = a r_1 r_2 = c
   $$

#### Example 1

Sketch the graph of $y = 3(x + 1)(x - 1)$ using the method of factorization.

**Solution**
1. The function is in factored form with $a = 3$, $r_1 = -1$, and $r_2 = 1$.
2. Since $a = 3 > 0$, the parabola opens upward.
3. The $x$-intercepts are $(-1, 0)$ and $(1, 0)$.
4. The axis of symmetry is $x = \\dfrac{-1 + 1}{2} = 0$.
5. The vertex is at $x = 0$:
   $$
   y = 3(0 + 1)(0 - 1) = 3(1)(-1) = -3 \\implies V(0, -3)
   $$
6. The $y$-intercept is also $(0, -3)$.
7. Plotting the intercepts and vertex gives the standard upward-opening parabola with minimum value $-3$.

#### Example 2

Find the equation of a parabola that has $x$-intercepts at $x = -1$ and $x = -2$ and passes through the point $(-3, 2)$.

**Solution**
Using factored form:
$$
y = a(x - r_1)(x - r_2) = a(x + 1)(x + 2)
$$
Substitute point $(-3, 2)$:
$$
2 = a(-3 + 1)(-3 + 2) = a(-2)(-1) = 2a \\implies a = 1
$$
Thus, the equation is:
$$
y = (x + 1)(x + 2) = x^2 + 3x + 2
$$
`
      },
      {
        slug: "1-2-algebraic-and-transcendental-functions",
        title: "1.2 Algebraic and Transcendental Functions",
        description: "Classification of functions into algebraic, polynomial, rational, and transcendental families.",
        order: 2,
        content: `## Introduction

Functions can be broadly categorized into algebraic and transcendental classes based on how their values are calculated from the independent variable.

## 1.2 Classification of Functions

### 1.2.1 Algebraic Functions
An **algebraic function** is a function that can be constructed using only algebraic operations: addition, subtraction, multiplication, division, and extracting roots (rational powers) applied to variables and constants.

Examples:
- **Polynomial functions:** $P(x) = a_n x^n + a_{n-1} x^{n-1} + \\dots + a_1 x + a_0$
- **Rational functions:** $R(x) = \\dfrac{P(x)}{Q(x)}$ where $Q(x) \\neq 0$
- **Irrational algebraic functions:** $f(x) = \\sqrt{x^2 + 2x}$, $g(x) = \\dfrac{2x - 3}{\\sqrt{x + 1}}$

### 1.2.2 Transcendental Functions
A function that **transcends** (cannot be expressed in terms of) a finite sequence of algebraic operations is called a **transcendental function**.

Transcendental functions are divided into:
1. **Fundamental Transcendental Functions:**
   - **Trigonometric functions:** $\\sin x, \\cos x, \\tan x, \\cot x, \\sec x, \\csc x$
   - **Exponential functions:** $f(x) = a^x$ where $a > 0, a \\neq 1$, such as $e^x, 2^x, 10^x$
   - **Logarithmic functions:** $f(x) = \\log_a x$ where $x > 0$, such as $\\ln x, \\log_{10} x$

2. **Non-Fundamental Transcendental Functions:**
   - **Inverse trigonometric functions:** $\\arcsin x, \\arccos x, \\arctan x$
   - **Hyperbolic functions:** $\\sinh x = \\dfrac{e^x - e^{-x}}{2}$, $\\cosh x = \\dfrac{e^x + e^{-x}}{2}$, $\\tanh x$
   - **Inverse hyperbolic functions:** $\\operatorname{arsinh} x, \\operatorname{arcosh} x$

#### Example 1

Classify each of the following functions as algebraic or transcendental:
1. $f(x) = \\dfrac{2x - 3}{x + 1}$
2. $g(x) = \\sec x$
3. $h(x) = \\dfrac{e^x - e^{-x}}{2}$

**Solution**
1. $f(x)$ is formed solely by division and addition of linear polynomials, hence it is an **algebraic (rational) function**.
2. $g(x) = \\sec x$ is a trigonometric function, hence it is a **transcendental function**.
3. $h(x) = \\sinh x$ involves the exponential base $e^x$, hence it is a **transcendental (hyperbolic) function**.
`
      },
      {
        slug: "1-3-graph-transformations",
        title: "1.3 Graph Transformations",
        description: "Vertical and horizontal translations, reflections across coordinate axes, stretching, and scaling.",
        order: 3,
        content: `## Introduction

Graph transformations allow us to obtain the graph of a new function from a known base (parent) graph through translations, reflections, and dilations without plotting points from scratch.

## 1.3 Geometric Transformations of Functions

Let $y = f(x)$ be a known function and $c > 0$ a positive real number.

### 1.3.1 Vertical and Horizontal Shifts (Translations)
- **Vertical Shift Up:** $y = f(x) + c$ shifts the graph vertically upward by $c$ units.
- **Vertical Shift Down:** $y = f(x) - c$ shifts the graph vertically downward by $c$ units.
- **Horizontal Shift Left:** $y = f(x + c)$ shifts the graph horizontally to the left by $c$ units.
- **Horizontal Shift Right:** $y = f(x - c)$ shifts the graph horizontally to the right by $c$ units.

### 1.3.2 Reflections
- **Reflection in the $x$-axis:** $y = -f(x)$ reflects the graph across the $x$-axis (reverses signs of $y$-coordinates).
- **Reflection in the $y$-axis:** $y = f(-x)$ reflects the graph across the $y$-axis (reverses signs of $x$-coordinates).

### 1.3.3 Vertical and Horizontal Scaling (Stretching / Compressing)
- **Vertical Stretch ($c > 1$):** $y = c f(x)$ stretches the graph vertically away from the $x$-axis by factor $c$.
- **Vertical Compression ($0 < c < 1$):** $y = c f(x)$ compresses the graph vertically toward the $x$-axis.
- **Horizontal Compression ($c > 1$):** $y = f(cx)$ compresses the graph horizontally toward the $y$-axis by factor $1/c$.
- **Horizontal Stretch ($0 < c < 1$):** $y = f(cx)$ stretches the graph horizontally away from the $y$-axis by factor $1/c$.

#### Example 1

Starting from the parent function $f(x) = x^2$, describe the sequence of transformations yielding $g(x) = -2(x - 3)^2 + 5$.

**Solution**
1. Horizontal shift right by $3$ units: $y = (x - 3)^2$.
2. Vertical stretch by factor $2$: $y = 2(x - 3)^2$.
3. Reflection across the $x$-axis: $y = -2(x - 3)^2$.
4. Vertical shift upward by $5$ units: $y = -2(x - 3)^2 + 5$.
The vertex moves from $(0, 0)$ to $(3, 5)$, and the parabola opens downward.
`
      },
      {
        slug: "1-4-rational-functions-and-asymptotes",
        title: "1.4 Rational Functions and Asymptotes",
        description: "Analyzing domain, vertical asymptotes, horizontal and oblique asymptotes, and removable discontinuities.",
        order: 4,
        content: `## Introduction

A rational function is a ratio of two polynomials:

$$
R(x) = \\frac{P(x)}{Q(x)}, \\quad Q(x) \\neq 0
$$

Because the denominator cannot equal zero, rational functions frequently exhibit asymptotic behavior and discontinuities.

## 1.4 Asymptotes of Rational Functions

An **asymptote** is a straight line that a curve approaches arbitrarily closely as either $x$ or $y$ tends to infinity.

### 1.4.1 Vertical Asymptotes
If $P(x)$ and $Q(x)$ share no common factors, the line $x = a$ is a **vertical asymptote** if:

$$
\\lim_{x \\to a^+} R(x) = \\pm\\infty \\quad \\text{or} \\quad \\lim_{x \\to a^-} R(x) = \\pm\\infty
$$

Vertical asymptotes occur at the zeros of the denominator $Q(x) = 0$.

### 1.4.2 Horizontal Asymptotes
Let $n = \\operatorname{deg}(P)$ and $m = \\operatorname{deg}(Q)$:
1. **$n < m$ (Denominator has higher degree):** The $x$-axis ($y = 0$) is the horizontal asymptote:
   $$
   \\lim_{x \\to \\pm\\infty} R(x) = 0
   $$
2. **$n = m$ (Equal degrees):** The line $y = \\dfrac{a_n}{b_m}$ is the horizontal asymptote, where $a_n, b_m$ are leading coefficients.
3. **$n > m$ (Numerator has higher degree):** There is no horizontal asymptote.

### 1.4.3 Oblique (Slant) Asymptotes
When the degree of the numerator is exactly one higher than the denominator ($n = m + 1$), polynomial long division yields:

$$
R(x) = (mx + c) + \\frac{\\text{Remainder}}{Q(x)}
$$

As $x \\to \\pm\\infty$, the remainder term approaches zero, meaning $y = mx + c$ is a **slant (oblique) asymptote**.

#### Example 1

Find all asymptotes of $f(x) = \\dfrac{2x + 1}{x - 3}$.

**Solution**
1. **Vertical Asymptote:** Set denominator $x - 3 = 0 \\implies x = 3$.
2. **Horizontal Asymptote:** Degrees of numerator and denominator are both $1$.
   $$
   \\lim_{x \\to \\infty} \\frac{2x + 1}{x - 3} = \\lim_{x \\to \\infty} \\frac{2 + 1/x}{1 - 3/x} = 2
   $$
   Therefore, $y = 2$ is the horizontal asymptote.
`
      },
      {
        slug: "1-5-applications-of-functions",
        title: "1.5 Applications of Functions and Graph Modeling",
        description: "Formulating mathematical models for projectile trajectories, optimization setups, and economic cost-revenue models.",
        order: 5,
        content: `## Introduction

Mathematical modeling uses functions to translate real-world systems into algebraic and geometric relationships. Once formulated, function extrema and intercepts answer crucial practical questions.

## 1.5 Real-World Function Models

### 1.5.1 Projectile Motion
Under constant gravitational acceleration $g$, the vertical position $h(t)$ of an object launched with initial velocity $v_0$ from height $h_0$ is modeled by:

$$
h(t) = -\\frac{1}{2}g t^2 + v_0 t + h_0
$$

The maximum height occurs at the vertex time $t = \\dfrac{v_0}{g}$, and the landing time is obtained by solving $h(t) = 0$.

### 1.5.2 Economic Revenue, Cost, and Profit
1. **Revenue Function:** $R(x) = x \\cdot p(x)$, where $x$ is unit demand and $p(x)$ is unit price.
2. **Cost Function:** $C(x) = C_{\\mathrm{fixed}} + C_{\\mathrm{variable}}(x)$.
3. **Profit Function:**
   $$
   P(x) = R(x) - C(x)
   $$
Break-even points occur when $P(x) = 0 \\iff R(x) = C(x)$.

#### Example 1

A farmer has $120\\text{ m}$ of fencing to enclose a rectangular field adjacent to a straight river (no fence needed along the river). Express the enclosed area as a function of the width $x$, and determine the dimensions giving maximum area.

**Solution**
1. Let $x$ be the width perpendicular to the river. The length parallel to the river is $L = 120 - 2x$.
2. The area is:
   $$
   A(x) = x(120 - 2x) = -2x^2 + 120x
   $$
3. This is a downward-opening parabola ($a = -2 < 0$). The vertex occurs at:
   $$
   x = -\\frac{b}{2a} = -\\frac{120}{2(-2)} = 30\\text{ m}
   $$
4. The corresponding length is $L = 120 - 2(30) = 60\\text{ m}$.
5. The maximum area is $A(30) = 30 \\times 60 = 1800\\text{ m}^2$.
`
      }
    ]
  },
  {
    folder: "02-further-differentiation",
    lessons: [
      {
        slug: "2-1-derivatives-of-inverse-trigonometric-functions",
        title: "2.1 Derivatives of Inverse Trigonometric Functions",
        description: "Formulas and derivations for derivatives of arcsin, arccos, arctan, arccot, arcsec, and arccsc.",
        order: 1,
        content: `## Introduction

Inverse trigonometric functions reverse the action of restricted trigonometric functions. By applying implicit differentiation to the relation $x = \\sin y$, we establish the standard derivative formulas for all six inverse trigonometric functions.

## 2.1 Standard Derivatives

For $x$ within appropriate principal domains:

$$
\\begin{aligned}
\\frac{d}{dx}\\left(\\arcsin x\\right) &= \\frac{1}{\\sqrt{1 - x^2}}, \\quad |x| < 1 \\\\[8pt]
\\frac{d}{dx}\\left(\\arccos x\\right) &= -\\frac{1}{\\sqrt{1 - x^2}}, \\quad |x| < 1 \\\\[8pt]
\\frac{d}{dx}\\left(\\arctan x\\right) &= \\frac{1}{1 + x^2}, \\quad x \\in \\mathbb{R} \\\\[8pt]
\\frac{d}{dx}\\left(\\operatorname{arccot} x\\right) &= -\\frac{1}{1 + x^2}, \\quad x \\in \\mathbb{R} \\\\[8pt]
\\frac{d}{dx}\\left(\\operatorname{arcsec} x\\right) &= \\frac{1}{|x|\\sqrt{x^2 - 1}}, \\quad |x| > 1 \\\\[8pt]
\\frac{d}{dx}\\left(\\operatorname{arccsc} x\\right) &= -\\frac{1}{|x|\\sqrt{x^2 - 1}}, \\quad |x| > 1
\\end{aligned}
$$

### 2.1.1 Proof for $\\arcsin x$
Let $y = \\arcsin x$, so $x = \\sin y$ for $y \\in \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$. Differentiating both sides with respect to $x$:

$$
1 = \\cos y \\frac{dy}{dx} \\implies \\frac{dy}{dx} = \\frac{1}{\\cos y}
$$

Since $\\cos y = \\sqrt{1 - \\sin^2 y} = \\sqrt{1 - x^2}$ on this interval:

$$
\\frac{d}{dx}(\\arcsin x) = \\frac{1}{\\sqrt{1 - x^2}}
$$

#### Example 1

Find the derivative of $y = \\arctan(3x^2)$.

**Solution**
By the chain rule:
$$
\\frac{dy}{dx} = \\frac{1}{1 + (3x^2)^2} \\cdot \\frac{d}{dx}(3x^2) = \\frac{6x}{1 + 9x^4}
$$
`
      },
      {
        slug: "2-2-exponential-and-logarithmic-differentiation",
        title: "2.2 Differentiation of Exponential and Logarithmic Functions",
        description: "Derivatives of natural exponential, general exponential, natural log, and the method of logarithmic differentiation.",
        order: 2,
        content: `## Introduction

Exponential and logarithmic functions are natural inverses of one another and model continuous growth and decay.

## 2.2 Derivative Rules

$$
\\begin{aligned}
\\frac{d}{dx}(e^x) &= e^x \\\\[6pt]
\\frac{d}{dx}(a^x) &= a^x \\ln a, \\quad (a > 0) \\\\[6pt]
\\frac{d}{dx}(\\ln x) &= \\frac{1}{x}, \\quad (x > 0) \\\\[6pt]
\\frac{d}{dx}(\\log_a x) &= \\frac{1}{x \\ln a}
\\end{aligned}
$$

### 2.2.1 Logarithmic Differentiation
When a function has the variable in both the base and exponent, $y = [f(x)]^{g(x)}$, standard power and exponential rules do not apply directly. We take the natural logarithm of both sides:

$$
\\ln y = g(x) \\ln(f(x))
$$

Differentiating implicitly:

$$
\\frac{1}{y} \\frac{dy}{dx} = g'(x) \\ln(f(x)) + g(x) \\frac{f'(x)}{f(x)}
$$

Multiplying by $y$ yields $\\dfrac{dy}{dx}$.

#### Example 1

Find $\\dfrac{dy}{dx}$ for $y = x^x$ ($x > 0$).

**Solution**
Take the natural logarithm:
$$
\\ln y = x \\ln x
$$
Differentiate with respect to $x$:
$$
\\frac{1}{y} \\frac{dy}{dx} = (1)(\\ln x) + x \\left(\\frac{1}{x}\\right) = \\ln x + 1
$$
Multiply by $y$:
$$
\\frac{dy}{dx} = x^x(\\ln x + 1)
$$
`
      },
      {
        slug: "2-3-implicit-differentiation",
        title: "2.3 Implicit Differentiation",
        description: "Differentiating implicit equations where y cannot be easily solved in terms of x.",
        order: 3,
        content: `## Introduction

An equation in $x$ and $y$ of the form $F(x, y) = 0$ defines $y$ as an implicit function of $x$. Instead of explicitly solving for $y(x)$, we differentiate both sides with respect to $x$, treating $y$ as a differentiable function of $x$.

## 2.3 Procedure for Implicit Differentiation

1. Differentiate both sides of the equation with respect to $x$. Whenever a term containing $y$ is differentiated, multiply by $\\dfrac{dy}{dx}$ by the chain rule.
2. Collect all terms containing $\\dfrac{dy}{dx}$ on one side and move all remaining terms to the other side.
3. Factor out $\\dfrac{dy}{dx}$.
4. Solve algebraically for $\\dfrac{dy}{dx}$.

#### Example 1

Find the slope of the tangent to the circle $x^2 + y^2 = 25$ at the point $(3, 4)$.

**Solution**
Differentiating implicitly:
$$
2x + 2y \\frac{dy}{dx} = 0 \\implies \\frac{dy}{dx} = -\\frac{x}{y}
$$
At $(3, 4)$:
$$
\\left.\\frac{dy}{dx}\\right|_{(3,4)} = -\\frac{3}{4}
$$
The tangent line equation is:
$$
y - 4 = -\\frac{3}{4}(x - 3) \\implies 3x + 4y = 25
$$
`
      },
      {
        slug: "2-4-parametric-differentiation",
        title: "2.4 Parametric Differentiation",
        description: "Derivatives of parametric curves x = f(t), y = g(t) using the chain rule for first and second derivatives.",
        order: 4,
        content: `## Introduction

Many curves (such as cycloids, planetary orbits, and projectile paths) are defined parametrically using a third variable (parameter) $t$:

$$
x = f(t), \\quad y = g(t)
$$

## 2.4 First and Second Parametric Derivatives

### 2.4.1 First Derivative
By the chain rule:

$$
\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}, \\quad \\text{provided } \\frac{dx}{dt} \\neq 0
$$

### 2.4.2 Second Derivative
The second derivative is the derivative of $\\dfrac{dy}{dx}$ with respect to $x$:

$$
\\frac{d^2y}{dx^2} = \\frac{d}{dx}\\left(\\frac{dy}{dx}\\right) = \\frac{\\dfrac{d}{dt}\\left(\\dfrac{dy}{dx}\\right)}{\\dfrac{dx}{dt}}
$$

> **Caution:** $\\dfrac{d^2y}{dx^2} \\neq \\dfrac{d^2y/dt^2}{d^2x/dt^2}$.

#### Example 1

Find $\\dfrac{dy}{dx}$ and $\\dfrac{d^2y}{dx^2}$ for $x = a\\cos\\theta$, $y = a\\sin\\theta$.

**Solution**
1. Derivatives with respect to $\\theta$:
   $$
   \\frac{dx}{d\\theta} = -a\\sin\\theta, \\quad \\frac{dy}{d\\theta} = a\\cos\\theta
   $$
2. First derivative:
   $$
   \\frac{dy}{dx} = \\frac{a\\cos\\theta}{-a\\sin\\theta} = -\\cot\\theta
   $$
3. Second derivative:
   $$
   \\frac{d^2y}{dx^2} = \\frac{\\frac{d}{d\\theta}(-\\cot\\theta)}{\\frac{dx}{d\\theta}} = \\frac{\\csc^2\\theta}{-a\\sin\\theta} = -\\frac{1}{a\\sin^3\\theta}
   $$
`
      },
      {
        slug: "2-5-higher-order-derivatives",
        title: "2.5 Higher Order Derivatives",
        description: "Successive differentiation, nth derivatives, and Leibniz's rule for the nth derivative of a product.",
        order: 5,
        content: `## Introduction

Successive differentiation involves differentiating a function multiple times. The derivative of $f'(x)$ is the second derivative $f''(x)$, and continuing this process yields the $n$-th derivative $f^{(n)}(x)$.

## 2.5 Higher-Order Differentiation and Leibniz's Theorem

### 2.5.1 Notations
$$
y', \\; y'', \\; y''', \\dots, \\; y^{(n)} \\quad \\text{or} \\quad \\frac{dy}{dx}, \\; \\frac{d^2y}{dx^2}, \\dots, \\; \\frac{d^ny}{dx^n}
$$

### 2.5.2 Leibniz's Theorem for Product of Two Functions
If $u$ and $v$ are functions of $x$ possessing derivatives up to order $n$, then:

$$
(uv)^{(n)} = \\sum_{r=0}^n \\binom{n}{r} u^{(n-r)} v^{(r)} = u^{(n)}v + n u^{(n-1)}v' + \\frac{n(n-1)}{2!} u^{(n-2)}v'' + \\dots + u v^{(n)}
$$

This formula mirrors the algebraic Binomial Theorem.

#### Example 1

Find the second derivative of $y = x^3 \\ln x$.

**Solution**
First derivative:
$$
y' = 3x^2 \\ln x + x^3 \\left(\\frac{1}{x}\\right) = 3x^2 \\ln x + x^2
$$
Second derivative:
$$
y'' = 6x \\ln x + 3x^2\\left(\\frac{1}{x}\\right) + 2x = 6x \\ln x + 5x
$$
`
      },
      {
        slug: "2-6-taylor-and-maclaurin-series",
        title: "2.6 Taylor and Maclaurin Series",
        description: "Representing differentiable functions as infinite power series using Taylor and Maclaurin expansions.",
        order: 6,
        content: `## Introduction

Taylor and Maclaurin series represent smooth functions as polynomial series of infinite degree, enabling accurate numerical approximations and analytic evaluations.

## 2.6 Series Formulations

### 2.6.1 Maclaurin Series (Expansion about $x = 0$)
If $f(x)$ is infinitely differentiable at $x = 0$:

$$
f(x) = f(0) + f'(0)x + \\frac{f''(0)}{2!}x^2 + \\frac{f'''(0)}{3!}x^3 + \\dots + \\frac{f^{(n)}(0)}{n!}x^n + \\dots
$$

### 2.6.2 Standard Maclaurin Expansions
$$
\\begin{aligned}
e^x &= 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\dots \\\\[6pt]
\\sin x &= x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\dots \\\\[6pt]
\\cos x &= 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\dots \\\\[6pt]
\\ln(1 + x) &= x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\dots, \\quad -1 < x \\leq 1
\\end{aligned}
$$

### 2.6.3 Taylor Series (Expansion about $x = a$)
$$
f(x) = f(a) + f'(a)(x - a) + \\frac{f''(a)}{2!}(x - a)^2 + \\dots + \\frac{f^{(n)}(a)}{n!}(x - a)^n + \\dots
$$

#### Example 1

Expand $\\cos x$ in a Maclaurin series up to $x^4$.

**Solution**
$f(x) = \\cos x \\implies f(0) = 1$
$f'(x) = -\\sin x \\implies f'(0) = 0$
$f''(x) = -\\cos x \\implies f''(0) = -1$
$f'''(x) = \\sin x \\implies f'''(0) = 0$
$f^{(4)}(x) = \\cos x \\implies f^{(4)}(0) = 1$

Substituting into Maclaurin's formula:
$$
\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\dots = 1 - \\frac{x^2}{2} + \\frac{x^4}{24} - \\dots
$$
`
      },
      {
        slug: "2-7-maxima-minima-and-optimization",
        title: "2.7 Maxima, Minima, and Optimization",
        description: "First and second derivative tests, points of inflection, concavity, and solving practical optimization problems.",
        order: 7,
        content: `## Introduction

Optimization determines the best (maximum or minimum) values of a quantity subjected to practical constraints. Differential calculus provides rigorous tests to classify critical points.

## 2.7 Extrema Tests

### 2.7.1 Critical Points
A point $x = c$ in the domain of $f$ is a **critical point** if $f'(c) = 0$ or $f'(c)$ does not exist.

### 2.7.2 Second Derivative Test
Let $f$ be twice differentiable at a critical point where $f'(c) = 0$:
1. If $f''(c) < 0$, then $f$ has a **local maximum** at $x = c$.
2. If $f''(c) > 0$, then $f$ has a **local minimum** at $x = c$.
3. If $f''(c) = 0$, the test is inconclusive (use the First Derivative Test).

### 2.7.3 Points of Inflection and Concavity
- The graph is **concave upward** where $f''(x) > 0$.
- The graph is **concave downward** where $f''(x) < 0$.
- A **point of inflection** occurs where the concavity changes sign and $f''(x) = 0$ (or does not exist).

#### Example 1

Find the local extrema of $f(x) = 2x^3 - 9x^2 + 12x + 1$.

**Solution**
1. First derivative:
   $$
   f'(x) = 6x^2 - 18x + 12 = 6(x^2 - 3x + 2) = 6(x - 1)(x - 2)
   $$
   Setting $f'(x) = 0$ gives critical values $x = 1$ and $x = 2$.
2. Second derivative:
   $$
   f''(x) = 12x - 18
   $$
3. Test $x = 1$: $f''(1) = 12(1) - 18 = -6 < 0 \\implies$ Local Maximum at $x = 1$, with $f(1) = 6$.
4. Test $x = 2$: $f''(2) = 12(2) - 18 = +6 > 0 \\implies$ Local Minimum at $x = 2$, with $f(2) = 5$.
`
      }
    ]
  },
  {
    folder: "03-integration",
    lessons: [
      {
        slug: "3-1-indefinite-integrals",
        title: "3.1 Indefinite Integrals",
        description: "The anti-derivative, constant of integration, linearity properties, and standard integration rules.",
        order: 1,
        content: `## Introduction

Integration is the reverse process of differentiation. If $\\dfrac{d}{dx}[F(x)] = f(x)$, then $F(x)$ is an antiderivative of $f(x)$, denoted:

$$
\\int f(x) \\, dx = F(x) + C
$$

where $C$ is an arbitrary constant of integration.

## 3.1 Fundamental Integration Formulas

$$
\\begin{aligned}
\\int x^n \\, dx &= \\frac{x^{n+1}}{n+1} + C, \\quad (n \\neq -1) \\\\[8pt]
\\int \\frac{1}{x} \\, dx &= \\ln|x| + C \\\\[8pt]
\\int e^x \\, dx &= e^x + C \\\\[8pt]
\\int a^x \\, dx &= \\frac{a^x}{\\ln a} + C \\\\[8pt]
\\int \\cos x \\, dx &= \\sin x + C \\\\[8pt]
\\int \\sin x \\, dx &= -\\cos x + C \\\\[8pt]
\\int \\sec^2 x \\, dx &= \\tan x + C \\\\[8pt]
\\int \\frac{1}{\\sqrt{1 - x^2}} \\, dx &= \\arcsin x + C \\\\[8pt]
\\int \\frac{1}{1 + x^2} \\, dx &= \\arctan x + C
\\end{aligned}
$$

#### Example 1

Evaluate $\\int (3x^4 - 5x^2 + 7) \\, dx$.

**Solution**
Applying linearity:
$$
\\int (3x^4 - 5x^2 + 7) \\, dx = 3\\left(\\frac{x^5}{5}\\right) - 5\\left(\\frac{x^3}{3}\\right) + 7x + C = \\frac{3}{5}x^5 - \\frac{5}{3}x^3 + 7x + C
$$
`
      },
      {
        slug: "3-2-integration-by-substitution",
        title: "3.2 Integration by Substitution",
        description: "Variable substitution, chain rule reversal, and standard differential forms.",
        order: 2,
        content: `## Introduction

Integration by substitution transforms a complicated integral into a familiar basic form by changing the independent variable from $x$ to $u$.

## 3.2 Substitution Theorem

If $u = g(x)$ is a differentiable function whose range is an interval $I$, and $f$ is continuous on $I$:

$$
\\int f(g(x)) g'(x) \\, dx = \\int f(u) \\, du
$$

### 3.2.1 Core Patterns
1. **Power Pattern:**
   $$
   \\int [f(x)]^n f'(x) \\, dx = \\frac{[f(x)]^{n+1}}{n+1} + C, \\quad (n \\neq -1)
   $$
2. **Logarithmic Pattern:**
   $$
   \\int \\frac{f'(x)}{f(x)} \\, dx = \\ln|f(x)| + C
   $$

#### Example 1

Evaluate $\\int 2x \\sqrt{x^2 + 1} \\, dx$.

**Solution**
Let $u = x^2 + 1$, then $du = 2x \\, dx$:
$$
\\int \\sqrt{u} \\, du = \\int u^{1/2} \\, du = \\frac{u^{3/2}}{3/2} + C = \\frac{2}{3}(x^2 + 1)^{3/2} + C
$$
`
      },
      {
        slug: "3-3-integrals-of-trigonometric-functions",
        title: "3.3 Trigonometric Integrals and Substitutions",
        description: "Integrals of tangent, cotangent, secant, cosecant, and trigonometric substitutions for radical forms.",
        order: 3,
        content: `## Introduction

Trigonometric identities enable integration of powers and products of trigonometric functions, while trigonometric substitutions resolve algebraic integrals containing square roots.

## 3.3 Key Trigonometric Results

$$
\\begin{aligned}
\\int \\tan x \\, dx &= \\ln|\\sec x| + C \\\\[6pt]
\\int \\cot x \\, dx &= \\ln|\\sin x| + C \\\\[6pt]
\\int \\sec x \\, dx &= \\ln|\\sec x + \\tan x| + C \\\\[6pt]
\\int \\csc x \\, dx &= \\ln|\\csc x - \\cot x| + C
\\end{aligned}
$$

### 3.3.1 Trigonometric Substitutions
- For $\\sqrt{a^2 - x^2}$: substitute $x = a\\sin\\theta$, $\\sqrt{a^2 - x^2} = a\\cos\\theta$.
- For $\\sqrt{a^2 + x^2}$: substitute $x = a\\tan\\theta$, $\\sqrt{a^2 + x^2} = a\\sec\\theta$.
- For $\\sqrt{x^2 - a^2}$: substitute $x = a\\sec\\theta$, $\\sqrt{x^2 - a^2} = a\\tan\\theta$.

#### Example 1

Evaluate $\\int \\frac{dx}{\\sqrt{9 - x^2}}$.

**Solution**
Let $x = 3\\sin\\theta \\implies dx = 3\\cos\\theta \\, d\\theta$.
$$
\\int \\frac{3\\cos\\theta \\, d\\theta}{\\sqrt{9 - 9\\sin^2\\theta}} = \\int \\frac{3\\cos\\theta}{3\\cos\\theta} \\, d\\theta = \\int 1 \\, d\\theta = \\theta + C = \\arcsin\\left(\\frac{x}{3}\\right) + C
$$
`
      },
      {
        slug: "3-4-integration-by-parts",
        title: "3.4 Integration by Parts",
        description: "The product rule for integration, the ILATE selection rule, and recursive integrals.",
        order: 4,
        content: `## Introduction

Integration by parts is the integral counterpart of the differential product rule.

## 3.4 Integration by Parts Formula

$$
\\int u \\frac{dv}{dx} \\, dx = u v - \\int v \\frac{du}{dx} \\, dx \\quad \\text{or} \\quad \\int u \\, dv = uv - \\int v \\, du
$$

### 3.4.1 Priority for Selecting $u$ (ILATE Rule)
1. **I:** Inverse trigonometric functions ($\\arcsin x, \\arctan x$)
2. **L:** Logarithmic functions ($\\ln x, \\log x$)
3. **A:** Algebraic functions ($x^n, x^2 + 1$)
4. **T:** Trigonometric functions ($\\sin x, \\cos x$)
5. **E:** Exponential functions ($e^x, a^x$)

### 3.4.2 Special Exponential Theorem
$$
\\int e^{ax} [a f(x) + f'(x)] \\, dx = e^{ax} f(x) + C
$$

#### Example 1

Evaluate $\\int x e^x \\, dx$.

**Solution**
Choose $u = x$ (algebraic) and $dv = e^x dx$ (exponential).
Then $du = dx$ and $v = e^x$.
$$
\\int x e^x \\, dx = x e^x - \\int e^x \\, dx = x e^x - e^x + C = (x - 1)e^x + C
$$
`
      },
      {
        slug: "3-5-integration-by-partial-fractions",
        title: "3.5 Integration by Partial Fractions",
        description: "Decomposing rational fractions into distinct linear, repeated linear, and irreducible quadratic partial fractions.",
        order: 5,
        content: `## Introduction

Rational functions $\\dfrac{P(x)}{Q(x)}$ where $\\operatorname{deg}(P) < \\operatorname{deg}(Q)$ can be decomposed into elementary partial fractions that are directly integrable.

## 3.5 Decomposition Cases

1. **Distinct Linear Factors:**
   $$
   \\frac{P(x)}{(x - a)(x - b)} = \\frac{A}{x - a} + \\frac{B}{x - b}
   $$
2. **Repeated Linear Factors:**
   $$
   \\frac{P(x)}{(x - a)^2} = \\frac{A}{x - a} + \\frac{B}{(x - a)^2}
   $$
3. **Irreducible Quadratic Factors:**
   $$
   \\frac{P(x)}{(x - a)(x^2 + bx + c)} = \\frac{A}{x - a} + \\frac{Bx + C}{x^2 + bx + c}
   $$

#### Example 1

Evaluate $\\int \\frac{1}{x^2 - 1} \\, dx$.

**Solution**
Decompose $\\dfrac{1}{(x - 1)(x + 1)} = \\dfrac{A}{x - 1} + \\dfrac{B}{x + 1}$:
$$
1 = A(x + 1) + B(x - 1)
$$
- Setting $x = 1 \\implies 1 = 2A \\implies A = 1/2$.
- Setting $x = -1 \\implies 1 = -2B \\implies B = -1/2$.
$$
\\int \\frac{1}{x^2 - 1} \\, dx = \\frac{1}{2}\\int \\frac{dx}{x - 1} - \\frac{1}{2}\\int \\frac{dx}{x + 1} = \\frac{1}{2}\\ln\\left|\\frac{x - 1}{x + 1}\\right| + C
$$
`
      },
      {
        slug: "3-6-definite-integrals-and-ftc",
        title: "3.6 Definite Integrals and Fundamental Theorem of Calculus",
        description: "Riemann sums, the Fundamental Theorem of Calculus, and algebraic properties of definite integrals.",
        order: 6,
        content: `## Introduction

A definite integral computes the accumulated value or signed area of a function over a closed interval $[a, b]$.

## 3.6 Fundamental Theorem of Calculus (FTC)

If $f$ is continuous on $[a, b]$ and $F$ is any antiderivative of $f$ ($F' = f$):

$$
\\int_a^b f(x) \\, dx = [F(x)]_a^b = F(b) - F(a)
$$

### 3.6.1 Key Properties
1. $\\int_a^b f(x) \\, dx = -\\int_b^a f(x) \\, dx$
2. $\\int_a^a f(x) \\, dx = 0$
3. $\\int_a^b f(x) \\, dx = \\int_a^c f(x) \\, dx + \\int_c^b f(x) \\, dx$
4. If $f$ is an **odd function** ($f(-x) = -f(x)$):
   $$
   \\int_{-a}^a f(x) \\, dx = 0
   $$
5. If $f$ is an **even function** ($f(-x) = f(x)$):
   $$
   \\int_{-a}^a f(x) \\, dx = 2 \\int_0^a f(x) \\, dx
   $$

#### Example 1

Evaluate $\\int_0^2 (3x^2 + 1) \\, dx$.

**Solution**
$$
\\int_0^2 (3x^2 + 1) \\, dx = \\left[x^3 + x\\right]_0^2 = (2^3 + 2) - (0^3 + 0) = 10 - 0 = 10
$$
`
      },
      {
        slug: "3-7-area-under-curve-and-between-curves",
        title: "3.7 Area Under and Between Curves",
        description: "Computing geometric area between curves and axes or between two intersecting functions.",
        order: 7,
        content: `## Introduction

The definite integral enables the exact determination of geometric areas enclosed by curves, eliminating the approximations of elementary geometry.

## 3.7 Area Formulas

### 3.7.1 Area Between a Curve and the $x$-Axis
If $y = f(x) \\geq 0$ on $[a, b]$, the area bounded by the curve, the $x$-axis, and the vertical lines $x = a$ and $x = b$ is:

$$
A = \\int_a^b f(x) \\, dx
$$

If the curve falls below the $x$-axis ($f(x) < 0$), the geometric area is:

$$
A = \\int_a^b |f(x)| \\, dx
$$

### 3.7.2 Area Between Two Curves
If $f(x) \\geq g(x)$ on $[a, b]$, the enclosed area between $y = f(x)$ and $y = g(x)$ is:

$$
A = \\int_a^b [f(x) - g(x)] \\, dx
$$

#### Example 1

Find the area bounded by the parabola $y = 4 - x^2$ and the $x$-axis.

**Solution**
1. Find intercepts by setting $y = 0$: $4 - x^2 = 0 \\implies x = \\pm 2$.
2. The parabola is above the $x$-axis on $[-2, 2]$.
3. By symmetry:
   $$
   A = \\int_{-2}^2 (4 - x^2) \\, dx = 2 \\int_0^2 (4 - x^2) \\, dx = 2 \\left[4x - \\frac{x^3}{3}\\right]_0^2 = 2\\left(8 - \\frac{8}{3}\\right) = \\frac{32}{3} \\text{ square units}
   $$
`
      }
    ]
  },
  {
    folder: "04-differential-equations",
    lessons: [
      {
        slug: "4-1-differential-equations-order-and-degree",
        title: "4.1 Introduction to Differential Equations",
        description: "Classifying differential equations by order and degree, general vs particular solutions, and formation of equations.",
        order: 1,
        content: `## Introduction

A differential equation is an equation relating an unknown function and one or more of its derivatives. Differential equations are the primary language used to formulate physical laws in mechanics, electricity, chemistry, and biology.

## 4.1 Order and Degree

- **Order:** The order of the highest derivative present in the differential equation.
- **Degree:** The power (exponent) of the highest derivative occurring in the equation, after the equation has been rationalized and freed of radicals and fractional exponents involving derivatives.

### Examples of Order and Degree
1. $\\dfrac{dy}{dx} + 5y = e^x$: Order $1$, Degree $1$.
2. $\\left(\\dfrac{d^2y}{dx^2}\\right)^3 + \\left(\\dfrac{dy}{dx}\\right)^4 + y = 0$: Order $2$, Degree $3$.
3. $\\sqrt{1 + \\left(\\dfrac{dy}{dx}\\right)^2} = \\dfrac{d^2y}{dx^2}$: Squaring both sides yields degree $2$ for order $2$.

## 4.2 Solutions of Differential Equations
- **General Solution:** A solution containing as many arbitrary constants as the order of the differential equation.
- **Particular Solution:** A solution obtained from the general solution by assigning specific values to the arbitrary constants using initial or boundary conditions.

#### Example 1

Verify that $y = A\\cos(2x) + B\\sin(2x)$ is a general solution of $\\dfrac{d^2y}{dx^2} + 4y = 0$.

**Solution**
$$
y' = -2A\\sin(2x) + 2B\\cos(2x)
$$
$$
y'' = -4A\\cos(2x) - 4B\\sin(2x) = -4[A\\cos(2x) + B\\sin(2x)] = -4y
$$
$$
y'' + 4y = -4y + 4y = 0 \\quad \\text{(Verified)}
$$
`
      },
      {
        slug: "4-2-separable-differential-equations",
        title: "4.2 Separable Differential Equations",
        description: "Solving first-order first-degree equations by separating variables and integrating both sides.",
        order: 2,
        content: `## Introduction

A first-order differential equation is **separable** if the variables $x$ and $y$ can be segregated so that each side depends on only one variable.

## 4.2 Method of Solution

A separable equation has the form:

$$
\\frac{dy}{dx} = g(x) h(y)
$$

Rewriting in differential form:

$$
\\frac{1}{h(y)} \\, dy = g(x) \\, dx, \\quad (h(y) \\neq 0)
$$

Integrating both sides yields the general solution:

$$
\\int \\frac{1}{h(y)} \\, dy = \\int g(x) \\, dx + C
$$

#### Example 1

Solve $\\dfrac{dy}{dx} = -\\dfrac{x}{y}$, given that $y(0) = 4$.

**Solution**
Separate variables:
$$
y \\, dy = -x \\, dx
$$
Integrate both sides:
$$
\\int y \\, dy = -\\int x \\, dx \\implies \\frac{y^2}{2} = -\\frac{x^2}{2} + C_1 \\implies x^2 + y^2 = 2C_1 = C
$$
Apply initial condition $x = 0, y = 4$:
$$
0^2 + 4^2 = C \\implies C = 16
$$
The particular solution is the circle:
$$
x^2 + y^2 = 16
$$
`
      },
      {
        slug: "4-3-homogeneous-equations-and-applications",
        title: "4.3 Homogeneous Differential Equations and Applications",
        description: "Homogeneous differential equations solved via y = vx substitution, orthogonal trajectories, and growth-decay modeling.",
        order: 3,
        content: `## Introduction

When a differential equation is not separable, algebraic substitutions often transform it into a separable form.

## 4.3 Homogeneous Differential Equations

A function $f(x, y)$ is **homogeneous of degree $n$** if:

$$
f(\\lambda x, \\lambda y) = \\lambda^n f(x, y)
$$

A differential equation $\\dfrac{dy}{dx} = \\dfrac{M(x, y)}{N(x, y)}$ is homogeneous if $M$ and $N$ are homogeneous functions of the same degree.

### 4.3.1 Substitution Method
Substitute $y = v x$, so $\\dfrac{dy}{dx} = v + x\\dfrac{dv}{dx}$. This converts the equation into a separable equation in $v$ and $x$.

## 4.4 Applications: Radioactive Decay and Population Growth
The rate of growth or decay of a quantity $N(t)$ proportional to its current amount satisfies:

$$
\\frac{dN}{dt} = k N \\implies N(t) = N_0 e^{kt}
$$

- If $k > 0$, it models exponential growth (e.g., bacteria).
- If $k < 0$, it models exponential decay (e.g., radioactive carbon-14).

#### Example 1

Solve $(x^2 + y^2) \\, dx - 2xy \\, dy = 0$.

**Solution**
Rewrite as:
$$
\\frac{dy}{dx} = \\frac{x^2 + y^2}{2xy}
$$
Substitute $y = vx$, $\\dfrac{dy}{dx} = v + x\\dfrac{dv}{dx}$:
$$
v + x\\frac{dv}{dx} = \\frac{x^2 + v^2 x^2}{2x(vx)} = \\frac{1 + v^2}{2v}
$$
$$
x\\frac{dv}{dx} = \\frac{1 + v^2}{2v} - v = \\frac{1 - v^2}{2v}
$$
Separating variables:
$$
\\frac{2v}{1 - v^2} \\, dv = \\frac{dx}{x}
$$
Integrating:
$$
-\\ln|1 - v^2| = \\ln|x| + C_1 \\implies \\ln|x(1 - v^2)| = C_2 \\implies x\\left(1 - \\frac{y^2}{x^2}\\right) = C \\implies x^2 - y^2 = Cx
$$
`
      }
    ]
  },
  {
    folder: "05-analytical-geometry",
    lessons: [
      {
        slug: "5-1-distance-ratio-and-collinearity",
        title: "5.1 Coordinate Systems and Distance Formula",
        description: "Cartesian coordinates, Euclidean distance, internal and external division of line segments, and collinearity.",
        order: 1,
        content: `## Introduction

Analytical geometry combines algebra with Cartesian coordinates to analyze geometric figures quantitatively.

## 5.1 Basic Metric Formulas

### 5.1.1 Distance Formula
The distance $d$ between two points $P(x_1, y_1)$ and $Q(x_2, y_2)$ in the Cartesian plane is:

$$
d(P, Q) = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}
$$

### 5.1.2 Ratio Formula (Section Formula)
The coordinates of a point $R(x, y)$ dividing the segment $P(x_1, y_1)Q(x_2, y_2)$ in the ratio $m_1 : m_2$:
- **Internal Division:**
  $$
  x = \\frac{m_1 x_2 + m_2 x_1}{m_1 + m_2}, \\quad y = \\frac{m_1 y_2 + m_2 y_1}{m_1 + m_2}
  $$
- **Midpoint Formula ($m_1 = m_2 = 1$):**
  $$
  M\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)
  $$

### 5.1.3 Collinearity Condition
Three points $A(x_1, y_1)$, $B(x_2, y_2)$, and $C(x_3, y_3)$ are collinear if and only if the area of the triangle formed by them is zero:

$$
\\begin{vmatrix}
x_1 & y_1 & 1 \\\\
x_2 & y_2 & 1 \\\\
x_3 & y_3 & 1
\\end{vmatrix} = 0
$$

#### Example 1

Find the coordinates of the point dividing the segment joining $A(1, -2)$ and $B(4, 7)$ internally in the ratio $2 : 1$.

**Solution**
$$
x = \\frac{2(4) + 1(1)}{2 + 1} = \\frac{8 + 1}{3} = 3
$$
$$
y = \\frac{2(7) + 1(-2)}{2 + 1} = \\frac{14 - 2}{3} = 4
$$
The point is $(3, 4)$.
`
      },
      {
        slug: "5-2-straight-lines-and-forms-of-equations",
        title: "5.2 Slope and Equations of Straight Lines",
        description: "Slope, inclination, slope-intercept, point-slope, two-point, intercept, and normal forms of linear equations.",
        order: 2,
        content: `## Introduction

A straight line is the simplest geometric locus in the plane, represented algebraically by a first-degree equation in two variables.

## 5.2 Forms of Straight Line Equations

### 5.2.1 Slope (Gradient)
For a line with inclination angle $\\theta$:

$$
m = \\tan\\theta = \\frac{y_2 - y_1}{x_2 - x_1}, \\quad (x_1 \\neq x_2)
$$

- Parallel lines have equal slopes: $m_1 = m_2$.
- Perpendicular lines satisfy: $m_1 m_2 = -1 \\implies m_2 = -\\dfrac{1}{m_1}$.

### 5.2.2 Standard Forms
1. **Slope-Intercept Form:** $y = mx + c$ ($m =$ slope, $c = y$-intercept)
2. **Point-Slope Form:** $y - y_1 = m(x - x_1)$
3. **Two-Point Form:** $\\dfrac{y - y_1}{y_2 - y_1} = \\dfrac{x - x_1}{x_2 - x_1}$
4. **Intercept Form:** $\\dfrac{x}{a} + \\dfrac{y}{b} = 1$ ($a = x$-intercept, $b = y$-intercept)
5. **General Linear Form:** $Ax + By + C = 0$ (slope $m = -A/B$)
6. **Normal Form:** $x\\cos\\alpha + y\\sin\\alpha = p$ ($p =$ perpendicular distance from origin, $\\alpha =$ normal angle)

#### Example 1

Find the equation of the line passing through $(2, 3)$ and perpendicular to $4x + 3y = 7$.

**Solution**
The slope of $4x + 3y = 7$ is $m_1 = -\\dfrac{4}{3}$.
The perpendicular slope is $m_2 = -\\dfrac{1}{-4/3} = \\dfrac{3}{4}$.
Using point-slope form:
$$
y - 3 = \\frac{3}{4}(x - 2) \\implies 4y - 12 = 3x - 6 \\implies 3x - 4y + 6 = 0
$$
`
      },
      {
        slug: "5-3-angle-between-lines-and-distance-from-point",
        title: "5.3 Angle Between Lines and Perpendicular Distance",
        description: "The angle between two lines, distance from a point to a line, and distance between parallel lines.",
        order: 3,
        content: `## Introduction

Geometric problems often require finding the intersection angle between two trajectories or measuring the shortest (perpendicular) clearance to a boundary line.

## 5.3 Angle and Distance Formulas

### 5.3.1 Angle Between Two Lines
If two non-perpendicular lines have slopes $m_1$ and $m_2$, the acute angle $\\theta$ between them is given by:

$$
\\tan\\theta = \\left| \\frac{m_2 - m_1}{1 + m_1 m_2} \\right|
$$

### 5.3.2 Perpendicular Distance from a Point to a Line
The shortest distance $d$ from point $P(x_1, y_1)$ to the line $Ax + By + C = 0$ is:

$$
d = \\frac{|A x_1 + B y_1 + C|}{\\sqrt{A^2 + B^2}}
$$

### 5.3.3 Distance Between Parallel Lines
For two parallel lines $Ax + By + C_1 = 0$ and $Ax + By + C_2 = 0$:

$$
d = \\frac{|C_1 - C_2|}{\\sqrt{A^2 + B^2}}
$$

#### Example 1

Find the perpendicular distance from point $(1, 2)$ to the line $3x - 4y + 15 = 0$.

**Solution**
$$
d = \\frac{|3(1) - 4(2) + 15|}{\\sqrt{3^2 + (-4)^2}} = \\frac{|3 - 8 + 15|}{\\sqrt{9 + 16}} = \\frac{10}{5} = 2 \\text{ units}
$$
`
      }
    ]
  },
  {
    folder: "06-conic-section",
    lessons: [
      {
        slug: "6-1-circle-equations-and-tangents",
        title: "6.1 The Circle",
        description: "Standard and general equations of a circle, tangents, normals, and length of tangents from an external point.",
        order: 1,
        content: `## Introduction

A circle is the locus of all points in a plane equidistant from a fixed point (center). The constant distance is called the radius.

## 6.1 Circle Formulations

### 6.1.1 Standard Form
The equation of a circle with center $(h, k)$ and radius $r$ is:

$$
(x - h)^2 + (y - k)^2 = r^2
$$

When centered at the origin $(0, 0)$: $x^2 + y^2 = r^2$.

### 6.1.2 General Equation
$$
x^2 + y^2 + 2gx + 2fy + c = 0
$$
- Center: $(-g, -f)$
- Radius: $r = \\sqrt{g^2 + f^2 - c}$ (real circle if $g^2 + f^2 - c > 0$)

### 6.1.3 Tangent and Normal
- Tangent to $x^2 + y^2 = r^2$ at $(x_1, y_1)$:
  $$
  x x_1 + y y_1 = r^2
  $$
- Length of tangent from external point $(x_1, y_1)$ to $x^2 + y^2 + 2gx + 2fy + c = 0$:
  $$
  L = \\sqrt{x_1^2 + y_1^2 + 2gx_1 + 2fy_1 + c}
  $$

#### Example 1

Find the center and radius of the circle $x^2 + y^2 - 4x + 6y - 12 = 0$.

**Solution**
Compare with general form:
$2g = -4 \\implies g = -2$
$2f = 6 \\implies f = 3$
$c = -12$
- Center: $(-g, -f) = (2, -3)$
- Radius: $r = \\sqrt{(-2)^2 + (3)^2 - (-12)} = \\sqrt{4 + 9 + 12} = \\sqrt{25} = 5$
`
      },
      {
        slug: "6-2-parabola-focus-directrix-axis",
        title: "6.2 The Parabola",
        description: "Definition by eccentricity e = 1, standard equations y^2 = 4ax and x^2 = 4ay, focus, directrix, and latus rectum.",
        order: 2,
        content: `## Introduction

A parabola is the locus of a point whose distance from a fixed point (focus) equals its perpendicular distance from a fixed line (directrix), corresponding to eccentricity $e = 1$.

## 6.2 Standard Parabola Equations

### 6.2.1 Horizontal Parabola: $y^2 = 4ax$ ($a > 0$)
- **Vertex:** $(0, 0)$
- **Focus:** $(a, 0)$
- **Directrix:** $x = -a$
- **Axis of Symmetry:** $y = 0$ ($x$-axis)
- **Length of Latus Rectum:** $4a$

### 6.2.2 Other Orientations
1. $y^2 = -4ax$: opens left, focus $(-a, 0)$, directrix $x = a$.
2. $x^2 = 4ay$: opens upward, focus $(0, a)$, directrix $y = -a$.
3. $x^2 = -4ay$: opens downward, focus $(0, -a)$, directrix $y = a$.

#### Example 1

Find the focus, vertex, directrix, and axis of $y^2 = 12x$.

**Solution**
Compare $y^2 = 4ax \\implies 4a = 12 \\implies a = 3$.
- Vertex: $(0, 0)$
- Focus: $(a, 0) = (3, 0)$
- Directrix: $x = -a \\implies x = -3$
- Axis of symmetry: $y = 0$
- Length of latus rectum: $4a = 12$
`
      },
      {
        slug: "6-3-ellipse-eccentricity-foci-vertices",
        title: "6.3 The Ellipse",
        description: "Standard equation of an ellipse, eccentricity e < 1, major and minor axes, foci, vertices, and directrices.",
        order: 3,
        content: `## Introduction

An ellipse is the locus of a point that moves such that the ratio of its distance from a focus to its distance from a directrix is a constant $e < 1$ (eccentricity). Equivalently, it is the set of points where the sum of distances to two foci is constant: $PF_1 + PF_2 = 2a$.

## 6.3 Standard Ellipse Formulation

$$
\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1, \\quad (a > b > 0)
$$

### 6.3.1 Key Properties ($a > b$)
- **Relation:** $b^2 = a^2(1 - e^2) \\implies c^2 = a^2 - b^2$, where $c = ae$.
- **Eccentricity:** $e = \\dfrac{c}{a} = \\dfrac{\\sqrt{a^2 - b^2}}{a} < 1$.
- **Foci:** $(\\pm c, 0) = (\\pm ae, 0)$.
- **Vertices:** $(\\pm a, 0)$.
- **Major Axis:** Length $2a$ along $x$-axis.
- **Minor Axis:** Length $2b$ along $y$-axis.
- **Directrices:** $x = \\pm \\dfrac{a}{e}$.
- **Length of Latus Rectum:** $\\dfrac{2b^2}{a}$.

#### Example 1

Find the foci, vertices, and eccentricity of $\\dfrac{x^2}{25} + \\dfrac{y^2}{16} = 1$.

**Solution**
Here $a^2 = 25 \\implies a = 5$, and $b^2 = 16 \\implies b = 4$.
1. $c = \\sqrt{a^2 - b^2} = \\sqrt{25 - 16} = \\sqrt{9} = 3$.
2. Eccentricity: $e = \\dfrac{c}{a} = \\dfrac{3}{5} = 0.6$.
3. Foci: $(\\pm 3, 0)$.
4. Vertices: $(\\pm 5, 0)$.
`
      },
      {
        slug: "6-4-hyperbola-asymptotes-and-standard-equations",
        title: "6.4 The Hyperbola",
        description: "Standard equation of a hyperbola, eccentricity e > 1, asymptotes, transverse and conjugate axes.",
        order: 4,
        content: `## Introduction

A hyperbola is the locus of a point moving such that the ratio of its distance from a focus to its distance from a directrix is constant $e > 1$. Equivalently, the absolute difference of distances to two foci is constant: $|PF_1 - PF_2| = 2a$.

## 6.4 Standard Form

$$
\\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1
$$

### 6.4.1 Key Characteristics
- **Relation:** $b^2 = a^2(e^2 - 1) \\implies c^2 = a^2 + b^2$, where $c = ae$.
- **Eccentricity:** $e = \\dfrac{c}{a} = \\dfrac{\\sqrt{a^2 + b^2}}{a} > 1$.
- **Foci:** $(\\pm c, 0) = (\\pm ae, 0)$.
- **Vertices:** $(\\pm a, 0)$.
- **Transverse Axis:** Length $2a$.
- **Conjugate Axis:** Length $2b$.
- **Asymptotes:** Straight lines passing through the center:
  $$
  y = \\pm \\frac{b}{a} x
  $$
- **Length of Latus Rectum:** $\\dfrac{2b^2}{a}$.

#### Example 1

Find the vertices, foci, and asymptotes of $\\dfrac{x^2}{16} - \\dfrac{y^2}{9} = 1$.

**Solution**
$a^2 = 16 \\implies a = 4$, $b^2 = 9 \\implies b = 3$.
1. $c = \\sqrt{16 + 9} = \\sqrt{25} = 5$.
2. Vertices: $(\\pm 4, 0)$.
3. Foci: $(\\pm 5, 0)$.
4. Eccentricity: $e = \\dfrac{5}{4} = 1.25$.
5. Asymptotes: $y = \\pm \\dfrac{3}{4} x$.
`
      },
      {
        slug: "6-5-tangents-and-normals-to-conics",
        title: "6.5 Tangents and Normals to Conics",
        description: "Condition of tangency y = mx + c, point-form equations T = 0, and equations of normals to conic sections.",
        order: 5,
        content: `## Introduction

The geometry of tangents and normals is fundamental to optics, satellite communications, and orbital mechanics.

## 6.5 Condition of Tangency

The line $y = mx + c$ is tangent to:
1. **Circle ($x^2 + y^2 = r^2$):**
   $$
   c^2 = r^2(1 + m^2) \\implies y = mx \\pm r\\sqrt{1 + m^2}
   $$
2. **Parabola ($y^2 = 4ax$):**
   $$
   c = \\frac{a}{m} \\implies y = mx + \\frac{a}{m}
   $$
3. **Ellipse ($\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$):**
   $$
   c^2 = a^2 m^2 + b^2 \\implies y = mx \\pm \\sqrt{a^2 m^2 + b^2}
   $$
4. **Hyperbola ($\\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1$):**
   $$
   c^2 = a^2 m^2 - b^2 \\implies y = mx \\pm \\sqrt{a^2 m^2 - b^2}
   $$

#### Example 1

Find the equation of the tangents to the parabola $y^2 = 8x$ having slope $m = 2$.

**Solution**
For $y^2 = 4ax \\implies 4a = 8 \\implies a = 2$.
Using $y = mx + \\dfrac{a}{m}$:
$$
y = 2x + \\frac{2}{2} = 2x + 1 \\implies 2x - y + 1 = 0
$$
`
      },
      {
        slug: "6-6-applications-and-reflective-properties",
        title: "6.6 Applications and Reflective Properties of Conics",
        description: "Reflective properties of parabolas, ellipses, and hyperbolas in physics, acoustics, and astronomy.",
        order: 6,
        content: `## Introduction

Conic sections possess remarkable focal reflective properties that make them essential in engineering, astrophysics, and medical technology.

## 6.6 Reflective Properties

1. **Parabolic Reflectors:** Any ray originating from the focus is reflected parallel to the axis of symmetry (and vice versa). Applications:
   - Satellite dishes and radio telescopes (concentrating parallel incoming cosmic signals to a receiver at the focus).
   - Automotive headlights and flashlights (producing parallel light beams from a bulb at the focus).
2. **Elliptical Whispering Galleries:** Any sound or light wave emitted from one focus reflects off the elliptical boundary directly toward the other focus. Applications:
   - Whispering galleries in architecture.
   - Extracorporeal Shock Wave Lithotripsy (kidney stone treatment using concentrated acoustic shockwaves).
3. **Hyperbolic Optics and Navigation:** Light directed toward one focus reflects as if it originated from the other focus. Used in Cassegrain telescope mirrors and LORAN radio navigation.
`
      }
    ]
  },
  {
    folder: "07-kinematics",
    lessons: [
      {
        slug: "7-1-rectilinear-motion-velocity-and-acceleration",
        title: "7.1 Rectilinear Motion, Velocity, and Acceleration",
        description: "Kinematics in one dimension, displacement, velocity, acceleration, and equations of uniformly accelerated motion.",
        order: 1,
        content: `## Introduction

Kinematics describes the motion of bodies in space without reference to the forces causing that motion. Rectilinear motion refers to motion along a straight coordinate line.

## 7.1 Kinematic Relations

Let $s(t)$ represent position (displacement) at time $t$.

### 7.1.1 Velocity and Acceleration
- **Velocity:** Rate of change of position:
  $$
  v(t) = \\frac{ds}{dt} = s'(t)
  $$
- **Speed:** The scalar magnitude $|v(t)|$.
- **Acceleration:** Rate of change of velocity:
  $$
  a(t) = \\frac{dv}{dt} = \\frac{d^2s}{dt^2} = v \\frac{dv}{ds}
  $$

### 7.1.2 Uniformly Accelerated Motion (Constant $a$)
$$
\\begin{aligned}
v &= v_0 + a t \\\\[6pt]
s &= v_0 t + \\frac{1}{2} a t^2 \\\\[6pt]
v^2 &= v_0^2 + 2 a s
\\end{aligned}
$$

#### Example 1

A particle moves along a straight line such that its displacement at time $t$ is $s(t) = 2t^3 - 9t^2 + 12t + 4$.
1. Find its velocity and acceleration as functions of $t$.
2. Determine when the particle is momentarily at rest.

**Solution**
1. Velocity:
   $$
   v(t) = s'(t) = 6t^2 - 18t + 12 = 6(t^2 - 3t + 2) = 6(t - 1)(t - 2)
   $$
   Acceleration:
   $$
   a(t) = v'(t) = 12t - 18
   $$
2. The particle is at rest when $v(t) = 0$:
   $$
   6(t - 1)(t - 2) = 0 \\implies t = 1\\text{ s} \\quad \\text{and} \\quad t = 2\\text{ s}
   $$
`
      }
    ]
  },
  {
    folder: "08-numerical-method",
    lessons: [
      {
        slug: "8-1-bisection-method",
        title: "8.1 Errors and The Bisection Method",
        description: "Numerical errors, Intermediate Value Theorem, and the bracket-halving Bisection algorithm for roots.",
        order: 1,
        content: `## Introduction

When transcendental or high-degree algebraic equations cannot be solved analytically, numerical iterative methods approximate the roots to any desired precision.

## 8.1 The Bisection Method

### 8.1.1 Intermediate Value Property
If $f(x)$ is continuous on $[a, b]$ and $f(a) \\cdot f(b) < 0$, then there exists at least one root $c \\in (a, b)$ such that $f(c) = 0$.

### 8.1.2 Bisection Algorithm
1. Compute midpoint $m_1 = \\dfrac{a + b}{2}$.
2. If $f(m_1) = 0$, $m_1$ is an exact root.
3. If $f(a) \\cdot f(m_1) < 0$, set $b = m_1$; otherwise set $a = m_1$.
4. Repeat the process until the interval width $|b - a| < \\epsilon$ (the tolerance).

At each step, the error is halved:
$$
\\text{Error}_n \\leq \\frac{b - a}{2^n}
$$

#### Example 1

Find an interval containing a root of $f(x) = x^3 - x - 2 = 0$.

**Solution**
$f(1) = 1^3 - 1 - 2 = -2 < 0$
$f(2) = 2^3 - 2 - 2 = 4 > 0$
Since $f(1) \\cdot f(2) < 0$, a root lies in $[1, 2]$.
First midpoint:
$$
m_1 = \\frac{1 + 2}{2} = 1.5
$$
$$
f(1.5) = (1.5)^3 - 1.5 - 2 = 3.375 - 3.5 = -0.125 < 0
$$
Since $f(1.5) < 0$ and $f(2) > 0$, the root lies in $[1.5, 2]$.
`
      },
      {
        slug: "8-2-regula-falsi-method",
        title: "8.2 Regula-Falsi Method (False Position Method)",
        description: "Linear interpolation method for root approximation with guaranteed bracketed convergence.",
        order: 2,
        content: `## Introduction

The Regula-Falsi (False Position) method improves upon the Bisection method by connecting points $(a, f(a))$ and $(b, f(b))$ with a secant line rather than simply bisecting the interval.

## 8.2 Formulation

The $x$-intercept of the secant line joining $(a, f(a))$ and $(b, f(b))$ is:

$$
c = \\frac{a f(b) - b f(a)}{f(b) - f(a)}
$$

### 8.2.1 Algorithm
1. Verify $f(a) \\cdot f(b) < 0$.
2. Calculate $c$ using the formula above.
3. If $f(c) = 0$, $c$ is the root.
4. If $f(a) \\cdot f(c) < 0$, set $b = c$; else set $a = c$.
5. Repeat until convergence.

#### Example 1

Apply one iteration of Regula-Falsi to $f(x) = x^3 - 2x - 5 = 0$ on $[2, 3]$.

**Solution**
$f(2) = 8 - 4 - 5 = -1$
$f(3) = 27 - 6 - 5 = 16$
$$
c_1 = \\frac{2(16) - 3(-1)}{16 - (-1)} = \\frac{32 + 3}{17} = \\frac{35}{17} \\approx 2.0588
$$
`
      },
      {
        slug: "8-3-newton-raphson-method",
        title: "8.3 Newton-Raphson Method",
        description: "Open-bracket tangent method for root finding with quadratic rate of convergence.",
        order: 3,
        content: `## Introduction

The Newton-Raphson method is one of the most widely used root-finding algorithms due to its rapid (quadratic) convergence near simple roots.

## 8.3 Formula and Derivation

Starting with an initial estimate $x_0$, the tangent line to $y = f(x)$ at $(x_0, f(x_0))$ has equation:

$$
y - f(x_0) = f'(x_0)(x - x_0)
$$

Setting $y = 0$ to find the $x$-intercept $x_1$:

$$
x_1 = x_0 - \\frac{f(x_0)}{f'(x_0)}
$$

In general:

$$
x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}, \\quad (f'(x_n) \\neq 0)
$$

### 8.3.1 Order of Convergence
The Newton-Raphson method has **quadratic convergence** (order $2$): the number of correct decimal places roughly doubles with each iteration.

#### Example 1

Calculate $\\sqrt{7}$ to three decimal places using the Newton-Raphson method.

**Solution**
Let $x = \\sqrt{7} \\implies x^2 - 7 = 0$. So $f(x) = x^2 - 7$ and $f'(x) = 2x$.
Iteration formula:
$$
x_{n+1} = x_n - \\frac{x_n^2 - 7}{2x_n} = \\frac{x_n^2 + 7}{2x_n}
$$
Start with $x_0 = 2.5$:
$$
x_1 = \\frac{(2.5)^2 + 7}{2(2.5)} = \\frac{6.25 + 7}{5} = \\frac{13.25}{5} = 2.65
$$
$$
x_2 = \\frac{(2.65)^2 + 7}{2(2.65)} = \\frac{7.0225 + 7}{5.3} \\approx 2.64575
$$
$$
\\sqrt{7} \\approx 2.646
$$
`
      },
      {
        slug: "8-4-numerical-integration-trapezoidal-and-simpson",
        title: "8.4 Numerical Integration",
        description: "Approximating definite integrals using the Trapezoidal Rule and Simpson's 1/3 Rule.",
        order: 4,
        content: `## Introduction

Numerical quadrature approximates the value of $\\int_a^b f(x) \\, dx$ when $f(x)$ lacks an elementary antiderivative or is provided as discrete data points.

## 8.4 Quadrature Rules

Divide $[a, b]$ into $n$ equal subintervals of width $h = \\dfrac{b - a}{n}$, with points $x_i = a + i h$ and values $y_i = f(x_i)$.

### 8.4.1 Trapezoidal Rule
Approximates the curve with straight line segments:

$$
\\int_a^b f(x) \\, dx \\approx \\frac{h}{2} \\left[ y_0 + 2(y_1 + y_2 + \\dots + y_{n-1}) + y_n \\right]
$$

### 8.4.2 Simpson's 1/3 Rule (Requires $n$ Even)
Approximates the curve using parabolic arcs across pairs of subintervals:

$$
\\int_a^b f(x) \\, dx \\approx \\frac{h}{3} \\left[ y_0 + 4(y_1 + y_3 + \\dots + y_{n-1}) + 2(y_2 + y_4 + \\dots + y_{n-2}) + y_n \\right]
$$

#### Example 1

Evaluate $\\int_0^1 \\dfrac{dx}{1 + x}$ with $n = 2$ using the Trapezoidal Rule.

**Solution**
$h = \\dfrac{1 - 0}{2} = 0.5$.
$x_0 = 0 \\implies y_0 = \\dfrac{1}{1 + 0} = 1$
$x_1 = 0.5 \\implies y_1 = \\dfrac{1}{1 + 0.5} = \\dfrac{2}{3} \\approx 0.6667$
$x_2 = 1.0 \\implies y_2 = \\dfrac{1}{1 + 1} = 0.5$

By Trapezoidal Rule:
$$
I \\approx \\frac{0.5}{2} \\left[ 1 + 2\\left(\\frac{2}{3}\\right) + 0.5 \\right] = 0.25 \\left[ 1.5 + \\frac{4}{3} \\right] = 0.25 \\left(\\frac{17}{6}\\right) = \\frac{17}{24} \\approx 0.7083
$$
(Exact value: $\\ln 2 \\approx 0.6931$).
`
      }
    ]
  },
  {
    folder: "09-inverse-trigonometric-functions-and-their-graphs",
    lessons: [
      {
        slug: "9-1-inverse-trig-domains-ranges-and-graphs",
        title: "9.1 Inverse Trigonometric Functions and Graphs",
        description: "Restricted domains, principal values, ranges, and graphs of inverse trigonometric functions.",
        order: 1,
        content: `## Introduction

Since trigonometric functions are periodic, they are not one-to-one over their entire natural domains. To define their inverses, their domains must be restricted to standard principal value intervals.

## 9.1 Principal Value Branches

| Function | Domain | Range (Principal Value) |
|---|---|---|
| $y = \\arcsin x$ | $[-1, 1]$ | $\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ |
| $y = \\arccos x$ | $[-1, 1]$ | $[0, \\pi]$ |
| $y = \\arctan x$ | $(-\\infty, \\infty)$ | $\\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$ |
| $y = \\operatorname{arccot} x$ | $(-\\infty, \\infty)$ | $(0, \\pi)$ |
| $y = \\operatorname{arcsec} x$ | $(-\\infty, -1] \\cup [1, \\infty)$ | $[0, \\pi] \\setminus \\{\\frac{\\pi}{2}\\}$ |
| $y = \\operatorname{arccsc} x$ | $(-\\infty, -1] \\cup [1, \\infty)$ | $\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right] \\setminus \\{0\\}$ |

### 9.1.1 Fundamental Identities
- $\\sin(\\arcsin x) = x$ for $x \\in [-1, 1]$
- $\\arcsin(-x) = -\\arcsin x$
- $\\arccos(-x) = \\pi - \\arccos x$
- $\\arctan(-x) = -\\arctan x$
- $\\arcsin x + \\arccos x = \\dfrac{\\pi}{2}$

#### Example 1

Find the principal value of $\\arccos\\left(-\\dfrac{1}{2}\\right)$.

**Solution**
We seek $\\theta \\in [0, \\pi]$ such that $\\cos\\theta = -\\dfrac{1}{2}$.
Since cosine is negative in Quadrant II:
$$
\\theta = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3}
$$
`
      },
      {
        slug: "9-2-addition-and-subtraction-formulas",
        title: "9.2 Addition and Subtraction Formulas for Inverse Trig",
        description: "Algebraic addition identities for inverse sine, cosine, and tangent functions.",
        order: 2,
        content: `## Introduction

Identities connecting inverse trigonometric functions allow simplification of expressions and analytical solutions of equations.

## 9.2 Key Addition and Subtraction Identities

### 9.2.1 Inverse Tangent Formulas
For $x y < 1$:

$$
\\arctan x + \\arctan y = \\arctan\\left(\\frac{x + y}{1 - xy}\\right)
$$

For $x y > -1$:

$$
\\arctan x - \\arctan y = \\arctan\\left(\\frac{x - y}{1 + xy}\\right)
$$

### 9.2.2 Inverse Sine and Cosine Formulas
$$
\\arcsin x \\pm \\arcsin y = \\arcsin\\left(x\\sqrt{1 - y^2} \\pm y\\sqrt{1 - x^2}\\right)
$$
$$
\\arccos x \\pm \\arccos y = \\arccos\\left(xy \\mp \\sqrt{1 - x^2}\\sqrt{1 - y^2}\\right)
$$

#### Example 1

Prove that $\\arctan\\left(\\frac{1}{2}\\right) + \\arctan\\left(\\frac{1}{3}\\right) = \\frac{\\pi}{4}$.

**Solution**
Since $xy = (1/2)(1/3) = 1/6 < 1$:
$$
\\arctan\\left(\\frac{1/2 + 1/3}{1 - (1/2)(1/3)}\\right) = \\arctan\\left(\\frac{5/6}{1 - 1/6}\\right) = \\arctan\\left(\\frac{5/6}{5/6}\\right) = \\arctan(1) = \\frac{\\pi}{4}
$$
`
      }
    ]
  },
  {
    folder: "10-solution-of-trigonometric-equations",
    lessons: [
      {
        slug: "10-1-trigonometric-equations-first-and-second-degree",
        title: "10.1 First and Second Degree Trigonometric Equations",
        description: "Solving linear and quadratic trigonometric equations over the principal interval [0, 2pi).",
        order: 1,
        content: `## Introduction

A trigonometric equation is an equation containing trigonometric functions of an unknown variable that is satisfied only by certain values of the angle, unlike an identity which is true for all angles.

## 10.1 Solution Strategy on $[0, 2\\pi)$

1. **Isolate the trigonometric function:**
   - Linear: $a\\sin\\theta + b = 0 \\implies \\sin\\theta = -b/a$.
   - Quadratic: Factor $a\\sin^2\\theta + b\\sin\\theta + c = 0$ or apply the quadratic formula.
2. **Find reference angle $\\alpha$:**
   Determine the acute angle $\\alpha$ such that $\\sin\\alpha = |k|$, $\\cos\\alpha = |k|$, or $\\tan\\alpha = |k|$.
3. **Determine quadrants:**
   Use the sign of the trigonometric ratio (ASTC rule: All, Sine, Tangent, Cosine) to place $\\theta$:
   - Quadrant I: $\\theta = \\alpha$
   - Quadrant II: $\\theta = \\pi - \\alpha$
   - Quadrant III: $\\theta = \\pi + \\alpha$
   - Quadrant IV: $\\theta = 2\\pi - \\alpha$

#### Example 1

Solve $2\\cos^2\\theta - \\cos\\theta - 1 = 0$ for $\\theta \\in [0, 2\\pi)$.

**Solution**
Factor the quadratic in $\\cos\\theta$:
$$
(2\\cos\\theta + 1)(\\cos\\theta - 1) = 0
$$
- Case 1: $\\cos\\theta = 1 \\implies \\theta = 0$.
- Case 2: $\\cos\\theta = -1/2$. The reference angle is $\\alpha = \\pi/3$.
  Cosine is negative in Quadrants II and III:
  $$
  \\theta = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3}, \\quad \\theta = \\pi + \\frac{\\pi}{3} = \\frac{4\\pi}{3}
  $$
The solutions are $\\left\\{0, \\dfrac{2\\pi}{3}, \\dfrac{4\\pi}{3}\\right\\}$.
`
      },
      {
        slug: "10-2-general-solutions-of-trigonometric-equations",
        title: "10.2 General Solutions of Trigonometric Equations",
        description: "Periodic properties of trigonometric functions and expressing complete infinite solution sets.",
        order: 2,
        content: `## Introduction

Because trigonometric functions are periodic, every solution in $[0, 2\\pi)$ repeats infinitely across the domain. The general solution represents the entire infinite set of roots.

## 10.2 General Solution Formulas

For $n \\in \\mathbb{Z}$:

1. **Sine Equations:** If $\\sin\\theta = \\sin\\alpha$, then:
   $$
   \\theta = n\\pi + (-1)^n \\alpha, \\quad n \\in \\mathbb{Z}
   $$
2. **Cosine Equations:** If $\\cos\\theta = \\cos\\alpha$, then:
   $$
   \\theta = 2n\\pi \\pm \\alpha, \\quad n \\in \\mathbb{Z}
   $$
3. **Tangent Equations:** If $\\tan\\theta = \\tan\\alpha$, then:
   $$
   \\theta = n\\pi + \\alpha, \\quad n \\in \\mathbb{Z}
   $$

#### Example 1

Find the general solution of $\\sin\\theta = \\dfrac{1}{2}$.

**Solution**
The principal root in $[-\\pi/2, \\pi/2]$ is $\\alpha = \\dfrac{\\pi}{6}$.
Applying the general sine formula:
$$
\\theta = n\\pi + (-1)^n \\frac{\\pi}{6}, \\quad n \\in \\mathbb{Z}
$$
`
      }
    ]
  },
  {
    folder: "11-vector-valued-functions-and-their-differentiations",
    lessons: [
      {
        slug: "11-1-vector-valued-functions-and-curves",
        title: "11.1 Vector-Valued Functions and Space Curves",
        description: "Component functions, domains, space curves, limits, and continuity of vector-valued functions.",
        order: 1,
        content: `## Introduction

A vector-valued function is a mapping from a subset of real numbers (time/parameter $t$) into a vector space $\\mathbb{R}^2$ or $\\mathbb{R}^3$. As the parameter varies, the tip of the position vector traces out a space curve.

## 11.1 Definition and Components

In $\\mathbb{R}^3$, a vector-valued function is expressed as:

$$
\\mathbf{r}(t) = f(t)\\mathbf{i} + g(t)\\mathbf{j} + h(t)\\mathbf{k} = \\langle f(t), g(t), h(t) \\rangle
$$

The functions $f(t), g(t), h(t)$ are the scalar component functions of $\\mathbf{r}(t)$.

### 11.1.1 Domain, Limit, and Continuity
- **Domain:** The intersection of the domains of all component functions:
  $$
  \\operatorname{Dom}(\\mathbf{r}) = \\operatorname{Dom}(f) \\cap \\operatorname{Dom}(g) \\cap \\operatorname{Dom}(h)
  $$
- **Limit:** Evaluated component-wise:
  $$
  \\lim_{t \\to a} \\mathbf{r}(t) = \\left[\\lim_{t \\to a} f(t)\\right]\\mathbf{i} + \\left[\\lim_{t \\to a} g(t)\\right]\\mathbf{j} + \\left[\\lim_{t \\to a} h(t)\\right]\\mathbf{k}
  $$
- **Continuity:** $\\mathbf{r}(t)$ is continuous at $t = a$ if $\\lim_{t \\to a} \\mathbf{r}(t) = \\mathbf{r}(a)$.

#### Example 1

Describe the curve traced by $\\mathbf{r}(t) = \\cos t \\,\\mathbf{i} + \\sin t \\,\\mathbf{j} + t \\,\\mathbf{k}$.

**Solution**
The parametric equations are:
$$
x = \\cos t, \\quad y = \\sin t, \\quad z = t
$$
Since $x^2 + y^2 = \\cos^2 t + \\sin^2 t = 1$, the curve lies entirely on the circular cylinder of radius $1$. As $t$ increases, $z = t$ increases linearly, producing a right circular **helix**.
`
      },
      {
        slug: "11-2-differentiation-and-integration-of-vector-functions",
        title: "11.2 Differentiation and Integration of Vector Functions",
        description: "Component-wise differentiation, product rules for dot and cross products, and vector integration.",
        order: 2,
        content: `## Introduction

Calculus operations on vector functions follow directly from applying scalar calculus to each component.

## 11.2 Vector Calculus Operations

### 11.2.1 Derivative
$$
\\mathbf{r}'(t) = \\frac{d\\mathbf{r}}{dt} = f'(t)\\mathbf{i} + g'(t)\\mathbf{j} + h'(t)\\mathbf{k}
$$

### 11.2.2 Differentiation Product Rules
Let $\\mathbf{u}(t), \\mathbf{v}(t)$ be vector functions and $c(t)$ a scalar function:
1. **Scalar multiple:** $\\dfrac{d}{dt}[c(t)\\mathbf{u}(t)] = c'(t)\\mathbf{u}(t) + c(t)\\mathbf{u}'(t)$
2. **Dot product:** $\\dfrac{d}{dt}[\\mathbf{u}(t) \\cdot \\mathbf{v}(t)] = \\mathbf{u}'(t) \\cdot \\mathbf{v}(t) + \\mathbf{u}(t) \\cdot \\mathbf{v}'(t)$
3. **Cross product:** $\\dfrac{d}{dt}[\\mathbf{u}(t) \\times \\mathbf{v}(t)] = \\mathbf{u}'(t) \\times \\mathbf{v}(t) + \\mathbf{u}(t) \\times \\mathbf{v}'(t)$ (order must be preserved!)

### 11.2.3 Definite and Indefinite Integrals
$$
\\int \\mathbf{r}(t) \\, dt = \\left(\\int f(t) \\, dt\\right)\\mathbf{i} + \\left(\\int g(t) \\, dt\\right)\\mathbf{j} + \\left(\\int h(t) \\, dt\\right)\\mathbf{k} + \\mathbf{C}
$$

#### Example 1

Find $\\mathbf{r}'(t)$ for $\\mathbf{r}(t) = t^2\\mathbf{i} + e^{3t}\\mathbf{j} + \\sin(2t)\\mathbf{k}$.

**Solution**
Differentiating each component with respect to $t$:
$$
\\mathbf{r}'(t) = 2t\\mathbf{i} + 3e^{3t}\\mathbf{j} + 2\\cos(2t)\\mathbf{k}
$$
`
      },
      {
        slug: "11-3-tangent-velocity-acceleration-and-curvature",
        title: "11.3 Tangent Vectors, Velocity, Acceleration, and Curvature",
        description: "Unit tangent vector, velocity and acceleration vectors in 3D, and the curvature of space curves.",
        order: 3,
        content: `## Introduction

Vector-valued functions provide the mathematical framework for dynamics and differential geometry.

## 11.3 Geometric and Physical Quantities

### 11.3.1 Velocity, Speed, and Acceleration
If $\\mathbf{r}(t)$ is the position vector of a moving particle:
- **Velocity vector:** $\\mathbf{v}(t) = \\mathbf{r}'(t)$ (points in direction of motion).
- **Speed:** The magnitude of velocity:
  $$
  v(t) = \\|\\mathbf{v}(t)\\| = \\sqrt{[f'(t)]^2 + [g'(t)]^2 + [h'(t)]^2}
  $$
- **Acceleration vector:** $\\mathbf{a}(t) = \\mathbf{v}'(t) = \\mathbf{r}''(t)$.

### 11.3.2 Unit Tangent Vector
The unit tangent vector $\\mathbf{T}(t)$ indicates the instantaneous direction of the curve:

$$
\\mathbf{T}(t) = \\frac{\\mathbf{r}'(t)}{\\|\\mathbf{r}'(t)\\|}
$$

### 11.3.3 Curvature $\\kappa$
The curvature $\\kappa$ measures how sharply a curve turns:

$$
\\kappa(t) = \\frac{\\|\\mathbf{r}'(t) \\times \\mathbf{r}''(t)\\|}{\\|\\mathbf{r}'(t)\\|^3}
$$

#### Example 1

Find the unit tangent vector $\\mathbf{T}(t)$ for $\\mathbf{r}(t) = 3\\cos t \\,\\mathbf{i} + 3\\sin t \\,\\mathbf{j} + 4t \\,\\mathbf{k}$.

**Solution**
1. Velocity:
   $$
   \\mathbf{r}'(t) = -3\\sin t \\,\\mathbf{i} + 3\\cos t \\,\\mathbf{j} + 4\\,\\mathbf{k}
   $$
2. Speed:
   $$
   \\|\\mathbf{r}'(t)\\| = \\sqrt{(-3\\sin t)^2 + (3\\cos t)^2 + 4^2} = \\sqrt{9(\\sin^2 t + \\cos^2 t) + 16} = \\sqrt{9 + 16} = 5
   $$
3. Unit Tangent Vector:
   $$
   \\mathbf{T}(t) = \\frac{\\mathbf{r}'(t)}{5} = -\\frac{3}{5}\\sin t \\,\\mathbf{i} + \\frac{3}{5}\\cos t \\,\\mathbf{j} + \\frac{4}{5}\\,\\mathbf{k}
   $$
`
      }
    ]
  }
];

async function generate() {
  let createdCount = 0;
  for (const ch of CHAPTERS) {
    const chapterDir = path.join(BASE_DIR, ch.folder);
    await fs.mkdir(chapterDir, { recursive: true });

    for (const lesson of ch.lessons) {
      const filePath = path.join(chapterDir, `${lesson.slug}.mdx`);
      const fileContent = `---
title: "${lesson.title}"
description: "${lesson.description}"
order: ${lesson.order}
---

${lesson.content.trim()}
`;
      await fs.writeFile(filePath, fileContent, "utf8");
      createdCount++;
      console.log(`Created: ${ch.folder}/${lesson.slug}.mdx`);
    }
  }
  console.log(`\nSuccessfully created ${createdCount} theory lesson MDX files.`);
}

generate().catch(console.error);
