export type PracticalBoard = "punjab" | "fbise";
export type PracticalGrade = "9" | "10" | "11" | "12";
export type PracticalSubject = "physics" | "chemistry" | "computer" | "biology";

export type PracticalLabLink = {
  component:
    | "KinematicsSimulator"
    | "WaveOpticsLab"
    | "ElectromagnetismLab"
    | "ElectricCircuitLab"
    | "LogicCircuitLab"
    | "ChemicalKineticsLab"
    | "AcidBaseTitrationLab"
    | "ChemicalEquilibriumLab"
    | "MendelianGeneticsLab"
    | "EnzymeKineticsLab"
    | "DnaTranscriptionLab"
    | "IdealGasCarnotLab"
    | "LorentzElectromagnetismLab";
  explorerId: string;
  title: string;
  practiceHint: string;
};

export type ObservationTable = {
  title: string;
  columns: string[];
  sampleRows: string[][];
  notes: string[];
};

export type Practical = {
  slug: string;
  title: string;
  shortTitle: string;
  boards: PracticalBoard[];
  grades: PracticalGrade[];
  subject: PracticalSubject;
  durationMinutes: number;
  marksHint: string;
  summary: string;
  isFree: boolean;
  apparatus: string[];
  setupChecklist: string[];
  observation: ObservationTable;
  formulaGuide: string[];
  leastCountTips: string[];
  vivaTraps: Array<{ question: string; trap: string; modelAnswer: string }>;
  examinerFavorites: string[];
  lab?: PracticalLabLink;
};

export const FREE_PRACTICAL_SLUGS = ["vernier-calipers", "ohms-law"] as const;

export const BOARD_LABELS: Record<PracticalBoard, string> = {
  punjab: "Punjab Board (BISE)",
  fbise: "Federal Board (FBISE)",
};

export const GRADE_LABELS: Record<PracticalGrade, string> = {
  "9": "Matric 9th",
  "10": "Matric 10th",
  "11": "FSc Part 1",
  "12": "FSc Part 2",
};

export const SUBJECT_LABELS: Record<PracticalSubject, string> = {
  physics: "Physics",
  chemistry: "Chemistry",
  computer: "Computer Science",
  biology: "Biology",
};

export const PRACTICALS: Practical[] = [
  {
    slug: "vernier-calipers",
    title: "Measurement of Volume / Diameter using Vernier Calipers",
    shortTitle: "Vernier Calipers",
    boards: ["punjab", "fbise"],
    grades: ["9", "11"],
    subject: "physics",
    durationMinutes: 25,
    marksHint: "BISE practical typically 30 marks: apparatus, readings, viva",
    summary:
      "Find the diameter, length, or volume of a cylinder, sphere, or beaker using Vernier calipers, with least count and zero-error correction.",
    isFree: true,
    apparatus: [
      "Vernier calipers",
      "Metal cylinder, sphere, or glass beaker",
      "Magnifying glass (optional)",
      "Practical notebook, pencil, and calculator",
    ],
    setupChecklist: [
      "Close the jaws gently and check whether the Vernier zero coincides with the main-scale zero.",
      "Record zero error with sign: positive if Vernier zero is to the right of main-scale zero.",
      "Hold the object firmly without over-tightening the jaws.",
      "Take at least three readings in different orientations and tabulate them.",
      "Show corrected readings, mean value, and SI unit on the observation table.",
    ],
    observation: {
      title: "Sample observation table — diameter of a cylinder",
      columns: [
        "Obs.",
        "Main scale reading (cm)",
        "Vernier coincidence",
        "Observed diameter (cm)",
        "Corrected diameter (cm)",
      ],
      sampleRows: [
        ["1", "1.20", "4", "1.24", "1.23"],
        ["2", "1.20", "5", "1.25", "1.24"],
        ["3", "1.10", "9", "1.19", "1.18"],
      ],
      notes: [
        "Least count = 0.01 cm when 10 VSD = 9 MSD of 1 mm.",
        "Corrected reading = observed reading − zero error.",
        "Mean diameter is used for volume: V = πr²h.",
      ],
    },
    formulaGuide: [
      "Least count = 1 MSD − 1 VSD. For a standard school Vernier, L.C. = 0.01 cm = 0.1 mm.",
      "Observed reading = main scale reading + (Vernier coincidence × least count).",
      "Zero correction: corrected reading = observed reading − (zero error).",
      "Volume of cylinder: $V = \\pi r^2 h$. Volume of sphere: $V = \\frac{4}{3}\\pi r^3$.",
      "Percentage error ≈ (least count / measured value) × 100, after averaging repeated readings.",
    ],
    leastCountTips: [
      "Always write least count with unit before the table.",
      "Positive zero error is subtracted; negative zero error is added (because subtracting a negative increases the reading).",
      "Do not round intermediate Vernier coincidences; keep two decimal places in centimetres.",
      "Convert the final answer to SI units if the examiner asks: 1 cm = 10⁻² m.",
    ],
    vivaTraps: [
      {
        question: "What is the least count of your Vernier calipers, and how did you find it?",
        trap: "Students quote 0.01 cm without explaining 1 MSD − 1 VSD.",
        modelAnswer:
          "Least count is the smallest length the instrument can measure. It equals 1 MSD − 1 VSD. If 10 Vernier divisions equal 9 mm, L.C. = 0.1 mm = 0.01 cm.",
      },
      {
        question: "Why do we take several readings and then the mean?",
        trap: "A vague 'to reduce error' without naming random error or non-uniform diameter.",
        modelAnswer:
          "The cylinder may not be perfectly uniform, and coincidence judgement has random error. The mean of repeated readings reduces random error and gives a more reliable diameter.",
      },
      {
        question: "What is zero error, and how do you correct it?",
        trap: "Mixing the sign of positive and negative zero error.",
        modelAnswer:
          "Zero error is the reading when jaws are closed. If Vernier zero is right of main-scale zero it is positive and is subtracted. If it is left, the error is negative and its magnitude is added.",
      },
    ],
    examinerFavorites: [
      "Define pitch and least count; Vernier calipers have no pitch in the screw-gauge sense.",
      "Why must jaws be closed gently before checking zero error?",
      "Can Vernier calipers measure the internal diameter of a hollow cylinder? Which jaws?",
      "State two sources of error besides zero error.",
    ],
  },
  {
    slug: "ohms-law",
    title: "Verification of Ohm's Law / Resistance by V–I Graph",
    shortTitle: "Ohm's Law",
    boards: ["punjab", "fbise"],
    grades: ["10", "12"],
    subject: "physics",
    durationMinutes: 30,
    marksHint: "Graph slope, circuit diagram, and viva carry most of the 30 marks",
    summary:
      "Assemble a series-parallel circuit, record V and I for a metallic conductor, plot V versus I, and find resistance from the slope.",
    isFree: true,
    apparatus: [
      "Battery or eliminator",
      "Ammeter and voltmeter",
      "Rheostat",
      "Unknown resistance wire or resistor",
      "Plug key, connecting wires, sandpaper",
    ],
    setupChecklist: [
      "Draw the circuit: ammeter in series, voltmeter in parallel with the unknown resistance.",
      "Clean wire ends and tighten terminals; keep the key open while connecting.",
      "Set the rheostat for minimum current before closing the key.",
      "Record least count of ammeter and voltmeter.",
      "Take at least five V–I pairs, plot the graph, and find R from the slope.",
    ],
    observation: {
      title: "Sample V–I observation table",
      columns: ["Obs.", "Voltmeter reading V (volt)", "Ammeter reading I (ampere)", "R = V/I (ohm)"],
      sampleRows: [
        ["1", "0.40", "0.20", "2.00"],
        ["2", "0.80", "0.39", "2.05"],
        ["3", "1.20", "0.60", "2.00"],
        ["4", "1.60", "0.81", "1.98"],
        ["5", "2.00", "1.00", "2.00"],
      ],
      notes: [
        "A straight line through the origin supports Ohm's law at constant temperature.",
        "Resistance from graph = ΔV / ΔI, not from a single pair if the examiner asks for slope.",
        "Mean R should be reported with unit ohm (Ω).",
      ],
    },
    formulaGuide: [
      "Ohm's law: $V = IR$ at constant temperature for an ohmic conductor.",
      "Resistance from a pair: $R = V/I$. From graph: $R = \\Delta V / \\Delta I$.",
      "Least count of meter = (range) / (number of divisions).",
      "Percent error in R combines relative errors in V and I: $\\frac{\\Delta R}{R} = \\frac{\\Delta V}{V} + \\frac{\\Delta I}{I}$.",
    ],
    leastCountTips: [
      "Write ammeter and voltmeter least counts above the table.",
      "Never connect an ammeter in parallel; it can burn out.",
      "Keep current modest so the wire does not heat and change resistance.",
      "SI unit of resistance is ohm; 1 Ω = 1 V/A.",
    ],
    vivaTraps: [
      {
        question: "Why is the ammeter connected in series and the voltmeter in parallel?",
        trap: "Students reverse the meters or cannot explain internal resistance.",
        modelAnswer:
          "An ammeter has very low resistance, so it is placed in series to measure circuit current without dropping much voltage. A voltmeter has very high resistance, so it is placed in parallel to measure potential difference without drawing appreciable current.",
      },
      {
        question: "Does the V–I graph of a filament bulb obey Ohm's law?",
        trap: "Saying yes because it is a graph of V and I.",
        modelAnswer:
          "No. A bulb filament heats up, resistance increases, and the V–I graph is curved. Ohm's law holds for metallic conductors only at constant temperature.",
      },
      {
        question: "What is the slope of the V–I graph?",
        trap: "Calling the slope current or conductance without stating axes.",
        modelAnswer:
          "If V is on the y-axis and I on the x-axis, the slope ΔV/ΔI equals resistance R. If axes are reversed, the slope is 1/R.",
      },
    ],
    examinerFavorites: [
      "State Ohm's law with the constant-temperature condition.",
      "Why is a rheostat used?",
      "What happens to resistance if the wire is heated?",
      "Define resistivity and write R = ρL/A.",
    ],
    lab: {
      component: "ElectricCircuitLab",
      explorerId: "electric-circuits",
      title: "RC Circuits & Ohmic Response Lab",
      practiceHint:
        "Vary supply voltage and resistance, watch current change, and connect the simulation to V = IR before you sit the viva.",
    },
  },
  {
    slug: "screw-gauge",
    title: "Measurement of Diameter / Thickness using Screw Gauge",
    shortTitle: "Screw Gauge",
    boards: ["punjab", "fbise"],
    grades: ["9", "11"],
    subject: "physics",
    durationMinutes: 25,
    marksHint: "Pitch, least count, and zero correction are viva favourites",
    summary:
      "Measure the diameter of a wire or thickness of a metal sheet with a micrometer screw gauge, correcting for zero error.",
    isFree: false,
    apparatus: [
      "Screw gauge (micrometer)",
      "Wire, glass plate, or metal sheet",
      "Practical notebook and pencil",
    ],
    setupChecklist: [
      "Find pitch by rotating the thimble and noting main-scale advance.",
      "Calculate least count = pitch / number of circular-scale divisions.",
      "Close the jaws with the ratchet and record zero error with sign.",
      "Grip the wire without crushing it; use the ratchet.",
      "Take readings along different diameters and average.",
    ],
    observation: {
      title: "Sample screw-gauge table",
      columns: [
        "Obs.",
        "Main scale (mm)",
        "Circular scale",
        "Observed diameter (mm)",
        "Corrected diameter (mm)",
      ],
      sampleRows: [
        ["1", "1.00", "48", "1.48", "1.46"],
        ["2", "1.00", "47", "1.47", "1.45"],
        ["3", "1.00", "49", "1.49", "1.47"],
      ],
      notes: [
        "Typical pitch = 0.5 mm or 1 mm; typical L.C. = 0.01 mm.",
        "Corrected reading = observed − zero error.",
        "Mean diameter is used for volume of wire if length is given.",
      ],
    },
    formulaGuide: [
      "Pitch = distance moved on the main scale in one complete rotation.",
      "Least count = pitch / N, where N is the number of circular-scale divisions.",
      "Observed reading = main scale + (circular reading × least count).",
      "Cross-sectional area of wire: $A = \\pi r^2$.",
    ],
    leastCountTips: [
      "Always use the ratchet; overtightening changes the reading.",
      "Backlash error: rotate the thimble in one direction only.",
      "Report the final diameter in mm and convert to metres if SI is required: 1 mm = 10⁻³ m.",
    ],
    vivaTraps: [
      {
        question: "Define pitch and least count of a screw gauge.",
        trap: "Using Vernier least-count language for a screw gauge.",
        modelAnswer:
          "Pitch is the linear distance advanced by the spindle in one full rotation. Least count is pitch divided by the number of circular-scale divisions, typically 0.01 mm.",
      },
      {
        question: "Why is a ratchet provided?",
        trap: "Saying it is only for decoration or speed.",
        modelAnswer:
          "The ratchet applies uniform pressure so the object is not crushed and readings stay reproducible.",
      },
      {
        question: "What is backlash error?",
        trap: "Confusing backlash with zero error.",
        modelAnswer:
          "Backlash error appears when the screw is reversed because of play in the threads. It is avoided by turning the thimble in one direction only.",
      },
    ],
    examinerFavorites: [
      "Which instrument is more precise: Vernier or screw gauge? Why?",
      "How will you measure the thickness of a glass plate?",
      "Write the SI unit of least count.",
    ],
  },
  {
    slug: "simple-pendulum",
    title: "Determination of g using a Simple Pendulum",
    shortTitle: "Simple Pendulum",
    boards: ["punjab", "fbise"],
    grades: ["9", "11"],
    subject: "physics",
    durationMinutes: 30,
    marksHint: "T²–L graph and small-amplitude condition are marked strictly",
    summary:
      "Measure time period for different lengths, plot L versus T², and find g from the slope.",
    isFree: false,
    apparatus: [
      "Pendulum bob, thread, and clamp stand",
      "Split cork or rigid support",
      "Metre rod and stopwatch",
      "Graph paper",
    ],
    setupChecklist: [
      "Measure length from the point of suspension to the centre of the bob.",
      "Keep amplitude small (θ < 10°) so SHM approximation holds.",
      "Time 20 oscillations, then find T; repeat and average.",
      "Record L and T for at least five lengths.",
      "Plot L on y-axis and T² on x-axis; slope = g / 4π².",
    ],
    observation: {
      title: "Sample pendulum table",
      columns: ["Obs.", "Length L (cm)", "Time for 20 osc. (s)", "T (s)", "T² (s²)"],
      sampleRows: [
        ["1", "70.0", "33.6", "1.68", "2.82"],
        ["2", "80.0", "35.8", "1.79", "3.20"],
        ["3", "90.0", "38.0", "1.90", "3.61"],
        ["4", "100.0", "40.2", "2.01", "4.04"],
      ],
      notes: [
        "g = 4π² L / T², or from slope of L–T² graph.",
        "Length must include the radius of the bob.",
        "Start the stopwatch after the pendulum has settled.",
      ],
    },
    formulaGuide: [
      "Time period: $T = 2\\pi\\sqrt{L/g}$, so $g = 4\\pi^2 L / T^2$.",
      "If L is plotted against T², slope $m = g / 4\\pi^2$, hence $g = 4\\pi^2 m$.",
      "Percent error in g is roughly $\\Delta L/L + 2\\Delta T/T$.",
    ],
    leastCountTips: [
      "Metre rod least count is usually 0.1 cm; stopwatch is 0.1 s or 0.01 s.",
      "Timing many oscillations reduces the relative error in T.",
      "Keep L in metres before substituting into the SI formula if g is required in m s⁻².",
    ],
    vivaTraps: [
      {
        question: "Why must the amplitude be small?",
        trap: "Saying only 'so it does not hit the stand'.",
        modelAnswer:
          "The formula T = 2π√(L/g) assumes SHM, which is valid only when sinθ ≈ θ, i.e. small angular amplitude.",
      },
      {
        question: "Why do we measure time for 20 oscillations instead of one?",
        trap: "No mention of reaction-time error.",
        modelAnswer:
          "Human reaction time is a large fraction of one period. Timing many oscillations makes the relative timing error much smaller.",
      },
      {
        question: "Does g depend on the mass of the bob?",
        trap: "Saying heavier bob falls faster, so T changes.",
        modelAnswer:
          "In the ideal simple pendulum, T is independent of mass. Mass cancels because gravitational force and inertia both scale with m.",
      },
    ],
    examinerFavorites: [
      "What is a second's pendulum?",
      "How does T change if the pendulum is taken to the moon?",
      "Why is the bob made heavy and small?",
    ],
    lab: {
      component: "KinematicsSimulator",
      explorerId: "kinematics",
      title: "Kinematics Simulator",
      practiceHint:
        "Use the motion lab to review period, displacement, and time graphs, then map those ideas onto pendulum SHM during viva.",
    },
  },
  {
    slug: "refraction-glass-slab",
    title: "Refraction through a Glass Slab / Refractive Index",
    shortTitle: "Glass Slab Refraction",
    boards: ["punjab", "fbise"],
    grades: ["10", "12"],
    subject: "physics",
    durationMinutes: 30,
    marksHint: "Ray diagram, lateral shift, and Snell's law are marked",
    summary:
      "Trace incident, refracted, and emergent rays through a rectangular glass slab and determine refractive index or lateral shift.",
    isFree: false,
    apparatus: [
      "Rectangular glass slab",
      "Drawing board, white paper, pins, protractor",
      "Pencil and ruler",
    ],
    setupChecklist: [
      "Fix paper and mark the slab outline without moving it later.",
      "Place two pins on the incident ray and two on the emergent ray.",
      "Remove the slab and join the rays; draw the normal at the point of incidence.",
      "Measure i and r for at least three angles.",
      "Show that the emergent ray is parallel to the incident ray.",
    ],
    observation: {
      title: "Sample i–r table",
      columns: ["Obs.", "i (degree)", "r (degree)", "sin i", "sin r", "μ = sin i / sin r"],
      sampleRows: [
        ["1", "30", "19", "0.500", "0.326", "1.53"],
        ["2", "40", "25", "0.643", "0.423", "1.52"],
        ["3", "50", "30", "0.766", "0.500", "1.53"],
      ],
      notes: [
        "Mean μ for glass is typically about 1.5.",
        "Emergent ray is parallel to incident ray for a rectangular slab.",
        "Lateral shift increases with slab thickness and angle of incidence.",
      ],
    },
    formulaGuide: [
      "Snell's law: $\\mu = \\sin i / \\sin r$ for air to glass.",
      "For a rectangular slab, $i = e$ and the emergent ray is parallel to the incident ray.",
      "Lateral shift $d = t \\, \\sin(i-r)/\\cos r$, where t is slab thickness.",
    ],
    leastCountTips: [
      "Protractor least count is 0.5° or 1°; read angles carefully from the normal.",
      "Pins must be vertical and far apart to reduce angular error.",
      "Keep the slab outline fixed; shifting the slab invalidates the ray diagram.",
    ],
    vivaTraps: [
      {
        question: "Why is the emergent ray parallel to the incident ray?",
        trap: "Saying refraction does not occur.",
        modelAnswer:
          "The two faces are parallel, so the ray bends toward the normal on entry and away by the same amount on exit. Net deviation is zero, but there is a lateral shift.",
      },
      {
        question: "Define refractive index.",
        trap: "Only saying 'how much light bends'.",
        modelAnswer:
          "Absolute refractive index is the ratio of speed of light in vacuum to speed in the medium, μ = c/v. By Snell's law it also equals sin i / sin r for air-to-medium incidence.",
      },
      {
        question: "What happens to lateral shift if slab thickness increases?",
        trap: "Saying shift decreases.",
        modelAnswer:
          "Lateral shift increases with thickness. A thicker slab displaces the emergent ray farther sideways.",
      },
    ],
    examinerFavorites: [
      "State laws of refraction.",
      "Why do we use optical pins?",
      "Does μ depend on angle of incidence?",
    ],
    lab: {
      component: "WaveOpticsLab",
      explorerId: "wave-optics",
      title: "Wave Optics Lab",
      practiceHint:
        "Review wavefronts, phase, and how a change of medium alters wavelength, then connect that picture to refraction viva questions.",
    },
  },
  {
    slug: "convex-lens-focal-length",
    title: "Focal Length of a Convex Lens by Lens Formula",
    shortTitle: "Convex Lens Focal Length",
    boards: ["punjab", "fbise"],
    grades: ["10", "12"],
    subject: "physics",
    durationMinutes: 30,
    marksHint: "Sign convention and sharp image criterion are checked",
    summary:
      "Locate a sharp image of a distant or laboratory object with a convex lens and compute focal length using the lens formula.",
    isFree: false,
    apparatus: [
      "Convex lens, optical bench or stands",
      "Illuminated object / candle or wire gauze",
      "Screen, metre scale",
    ],
    setupChecklist: [
      "Find rough focal length using a distant object.",
      "Mount lens, object, and screen coaxially.",
      "For several object distances, obtain a sharp inverted image and record u and v.",
      "Apply Cartesian sign convention consistently.",
      "Compute f from 1/f = 1/v − 1/u and average.",
    ],
    observation: {
      title: "Sample u–v table (new Cartesian convention)",
      columns: ["Obs.", "u (cm)", "v (cm)", "1/u (cm⁻¹)", "1/v (cm⁻¹)", "f (cm)"],
      sampleRows: [
        ["1", "−30.0", "30.0", "−0.033", "0.033", "15.0"],
        ["2", "−40.0", "24.0", "−0.025", "0.042", "15.0"],
        ["3", "−50.0", "21.4", "−0.020", "0.047", "15.0"],
      ],
      notes: [
        "Object distance u is negative; real image distance v is positive.",
        "f should come out positive for a convex lens.",
        "Index error of the optical bench must be applied if an optical bench is used.",
      ],
    },
    formulaGuide: [
      "Lens formula: $\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}$.",
      "Linear magnification: $m = v/u$ (with signs) or $m = h_i / h_o$.",
      "Power of lens: $P = 1/f$ with f in metres; unit dioptre.",
    ],
    leastCountTips: [
      "Metre scale least count is 0.1 cm.",
      "Parallax removal helps locate a sharp image.",
      "Report f in cm and, if asked, in metres for power calculation.",
    ],
    vivaTraps: [
      {
        question: "Why is the image inverted?",
        trap: "Saying the lens is dirty or wrongly placed.",
        modelAnswer:
          "A convex lens forms a real inverted image when the object is beyond F. Rays from the top of the object cross and meet below the principal axis.",
      },
      {
        question: "What is the sign of f for a convex lens?",
        trap: "Using the old real-is-positive convention inconsistently.",
        modelAnswer:
          "In the new Cartesian convention, focal length of a convex (converging) lens is positive.",
      },
      {
        question: "Can a convex lens form a virtual image?",
        trap: "Answering never.",
        modelAnswer:
          "Yes. When the object lies between the optical centre and F, the image is virtual, erect, and magnified.",
      },
    ],
    examinerFavorites: [
      "Define principal focus and focal length.",
      "Distinguish real and virtual images.",
      "What is power of a lens?",
    ],
    lab: {
      component: "WaveOpticsLab",
      explorerId: "wave-optics",
      title: "Wave Optics Lab",
      practiceHint:
        "Use the optics lab to visualise wavefront curvature, then relate focusing to the convex-lens ray diagram in your practical notebook.",
    },
  },
  {
    slug: "youngs-modulus",
    title: "Young's Modulus of a Wire (Searle's Apparatus)",
    shortTitle: "Young's Modulus",
    boards: ["punjab", "fbise"],
    grades: ["11"],
    subject: "physics",
    durationMinutes: 35,
    marksHint: "Load–extension graph and SI units of Y are viva staples",
    summary:
      "Measure extension of a wire under load, plot load versus extension, and calculate Young's modulus.",
    isFree: false,
    apparatus: [
      "Searle's apparatus with experimental and reference wires",
      "Slotted weights, screw gauge, metre scale",
      "Spirit level and hanger",
    ],
    setupChecklist: [
      "Measure wire diameter with a screw gauge at several places.",
      "Measure original length from support to the point where extension is measured.",
      "Remove kinks with a small dead load.",
      "Add loads in equal steps, wait, level the bubble, and record extension.",
      "Plot load–extension and use the linear region.",
    ],
    observation: {
      title: "Sample load–extension table",
      columns: ["Obs.", "Load M (kg)", "Micrometer reading (mm)", "Extension l (mm)"],
      sampleRows: [
        ["1", "0.5", "1.12", "0.18"],
        ["2", "1.0", "1.30", "0.36"],
        ["3", "1.5", "1.49", "0.55"],
        ["4", "2.0", "1.67", "0.73"],
      ],
      notes: [
        "Y = MgL / (πr² l) in the linear region.",
        "Unload and check that the wire returns, confirming elasticity.",
        "Diameter must be converted to radius in metres.",
      ],
    },
    formulaGuide: [
      "Young's modulus: $Y = \\frac{F/A}{\\Delta L / L} = \\frac{MgL}{\\pi r^2 l}$.",
      "Stress = F/A; strain = ΔL/L (dimensionless).",
      "SI unit of Y is pascal (N m⁻²).",
    ],
    leastCountTips: [
      "Screw gauge L.C. is typically 0.01 mm; radius error is doubled in area.",
      "Keep readings inside the elastic limit; the graph must stay linear.",
      "Convert every length to metres before substituting.",
    ],
    vivaTraps: [
      {
        question: "Define Young's modulus.",
        trap: "Giving only the formula without stress/strain.",
        modelAnswer:
          "Young's modulus is longitudinal stress divided by longitudinal strain within the elastic limit: Y = (F/A) / (ΔL/L).",
      },
      {
        question: "Why is a reference wire used?",
        trap: "Saying it doubles the load.",
        modelAnswer:
          "The reference wire compensates for yielding of the support and temperature changes, so the micrometer reads extension of the experimental wire only.",
      },
      {
        question: "What is the SI unit of strain?",
        trap: "Giving metre or pascal.",
        modelAnswer:
          "Strain is a ratio of lengths, so it has no unit. Stress and Young's modulus have the unit pascal.",
      },
    ],
    examinerFavorites: [
      "State Hooke's law.",
      "Why should the wire be thin and long?",
      "What is elastic limit?",
    ],
  },
  {
    slug: "meter-bridge",
    title: "Unknown Resistance using a Meter Bridge",
    shortTitle: "Meter Bridge",
    boards: ["punjab", "fbise"],
    grades: ["12"],
    subject: "physics",
    durationMinutes: 30,
    marksHint: "Null point, end corrections, and Wheatstone principle",
    summary:
      "Balance a Wheatstone network on a one-metre wire and find unknown resistance from the balance length.",
    isFree: false,
    apparatus: [
      "Meter bridge, resistance box, unknown resistance",
      "Galvanometer, jockey, battery, key",
      "Connecting wires",
    ],
    setupChecklist: [
      "Connect X in the left gap and R in the right gap.",
      "Insert the key and tap the jockey gently to find the null point.",
      "Keep the balance point near the middle of the wire.",
      "Interchange X and R or repeat for several R values.",
      "Record l and (100 − l) and compute X.",
    ],
    observation: {
      title: "Sample meter-bridge table",
      columns: ["Obs.", "R (ohm)", "Balance length l (cm)", "100 − l (cm)", "X = R l / (100 − l)"],
      sampleRows: [
        ["1", "2", "48.5", "51.5", "1.88"],
        ["2", "3", "38.2", "61.8", "1.85"],
        ["3", "4", "31.6", "68.4", "1.85"],
      ],
      notes: [
        "At balance, X / R = l / (100 − l) if X is in the left gap.",
        "Null deflection means no current through the galvanometer.",
        "Mean X is reported in ohm.",
      ],
    },
    formulaGuide: [
      "Wheatstone condition: $P/Q = R/S$.",
      "Meter bridge: $X = R \\, l / (100 - l)$ when X is in the left gap and l is measured from the left end.",
      "Resistivity: $\\rho = X A / L$.",
    ],
    leastCountTips: [
      "Metre-bridge scale least count is 0.1 cm.",
      "Jockey contact must be momentary to avoid heating the wire.",
      "End corrections matter if the balance point is too close to either end.",
    ],
    vivaTraps: [
      {
        question: "Why is a meter bridge called a Wheatstone bridge?",
        trap: "Unable to identify the four arms.",
        modelAnswer:
          "The two resistance gaps and the two wire segments form the four arms of a Wheatstone bridge. At balance, the galvanometer shows zero current.",
      },
      {
        question: "Why should the null point lie near 50 cm?",
        trap: "Saying it is only for convenience of reading.",
        modelAnswer:
          "Near the middle, percentage error due to end resistances and length measurement is minimum, so X is more accurate.",
      },
      {
        question: "What is a jockey?",
        trap: "Calling it a switch or rheostat.",
        modelAnswer:
          "A jockey is a sliding knife-edge contact used to locate the point on the bridge wire where the galvanometer shows no deflection.",
      },
    ],
    examinerFavorites: [
      "State Kirchhoff's laws used in the bridge.",
      "Why is the bridge wire of uniform cross-section?",
      "What happens if the galvanometer is replaced by a voltmeter?",
    ],
    lab: {
      component: "ElectricCircuitLab",
      explorerId: "electric-circuits",
      title: "Electric Circuit Lab",
      practiceHint:
        "Review series-parallel current and potential division, then map those ideas onto the meter-bridge balance condition.",
    },
  },
  {
    slug: "potentiometer",
    title: "Comparison of EMFs using a Potentiometer",
    shortTitle: "Potentiometer EMF",
    boards: ["punjab", "fbise"],
    grades: ["12"],
    subject: "physics",
    durationMinutes: 35,
    marksHint: "Null method and why potentiometer is preferred over a voltmeter",
    summary:
      "Find the balancing lengths of two cells on a potentiometer wire and compare their EMFs.",
    isFree: false,
    apparatus: [
      "Potentiometer, battery, rheostat, key",
      "Two cells, galvanometer, jockey",
      "Connecting wires",
    ],
    setupChecklist: [
      "Connect the driving cell so that the fall of potential is uniform along the wire.",
      "Connect the test cell with positive terminals together at the zero end.",
      "Find balancing lengths l1 and l2 for the two cells.",
      "Keep the driving EMF greater than either test EMF.",
      "Compute E1/E2 = l1/l2.",
    ],
    observation: {
      title: "Sample potentiometer table",
      columns: ["Obs.", "Balancing length l1 (cm)", "Balancing length l2 (cm)", "E1/E2 = l1/l2"],
      sampleRows: [
        ["1", "312", "268", "1.16"],
        ["2", "310", "266", "1.17"],
        ["3", "314", "270", "1.16"],
      ],
      notes: [
        "At balance the potentiometer draws no current from the test cell, so it measures EMF, not terminal voltage.",
        "Potential gradient k = E / L.",
        "Longer wire improves precision.",
      ],
    },
    formulaGuide: [
      "Potential gradient: $k = V/L$.",
      "EMF of a cell: $E = k l$, where l is the balancing length.",
      "Comparison: $E_1 / E_2 = l_1 / l_2$.",
    ],
    leastCountTips: [
      "Read balancing length to 0.1 cm.",
      "Do not drag the jockey; tap and lift.",
      "If no balance is found, check polarity and whether the driving EMF is large enough.",
    ],
    vivaTraps: [
      {
        question: "Why is a potentiometer preferred to a voltmeter for measuring EMF?",
        trap: "Saying it is cheaper or longer.",
        modelAnswer:
          "At the null point the potentiometer draws no current from the cell, so the measured value is the true EMF. A voltmeter draws current and reads terminal voltage.",
      },
      {
        question: "What is potential gradient?",
        trap: "Confusing it with current.",
        modelAnswer:
          "Potential gradient is the fall of potential per unit length of the potentiometer wire, k = V/L.",
      },
      {
        question: "Why must the driving battery have a larger EMF than the test cell?",
        trap: "No physical reason given.",
        modelAnswer:
          "The potential drop along the whole wire must exceed the test EMF; otherwise no balance point exists on the wire.",
      },
    ],
    examinerFavorites: [
      "Define EMF and terminal potential difference.",
      "How can a potentiometer measure internal resistance?",
      "Why is the wire made of manganin or constantan?",
    ],
    lab: {
      component: "ElectricCircuitLab",
      explorerId: "electric-circuits",
      title: "Electric Circuit Lab",
      practiceHint:
        "Watch how voltage and current share in a circuit, then explain why a null potentiometer measures EMF without loading the cell.",
    },
  },
  {
    slug: "solenoid-magnetic-field",
    title: "Magnetic Field of a Current-Carrying Solenoid",
    shortTitle: "Solenoid Magnetic Field",
    boards: ["punjab", "fbise"],
    grades: ["10", "12"],
    subject: "physics",
    durationMinutes: 30,
    marksHint: "Right-hand rule and B = μ0 n I are examiner favourites",
    summary:
      "Map the magnetic field of a bar magnet or solenoid, or relate field strength to current and turns in a solenoid.",
    isFree: false,
    apparatus: [
      "Solenoid or bar magnet",
      "Battery, rheostat, ammeter, plug key",
      "Compass needle, drawing board, paper",
    ],
    setupChecklist: [
      "Place the compass away from iron objects and the battery.",
      "Mark the direction of the earth's field first.",
      "Trace field lines by stepping the compass needle.",
      "For a solenoid, reverse current and confirm that poles reverse.",
      "Keep current within the rated value.",
    ],
    observation: {
      title: "Sample field-mapping notes",
      columns: ["Obs.", "Current I (A)", "Compass deflection / pole", "Field direction"],
      sampleRows: [
        ["1", "0.5", "North end of needle away from left face", "Left face acts as N"],
        ["2", "1.0", "Stronger deflection, same sense", "Field stronger"],
        ["3", "1.0 reversed", "Poles interchange", "Field reversed"],
      ],
      notes: [
        "Inside a long solenoid the field is nearly uniform and parallel to the axis.",
        "Field lines emerge from the north pole and enter the south pole.",
        "Right-hand grip rule gives the polarity of the solenoid.",
      ],
    },
    formulaGuide: [
      "Solenoid field: $B = \\mu_0 n I$, where n is turns per unit length.",
      "Force on a moving charge: $\\mathbf{F} = q(\\mathbf{v} \\times \\mathbf{B})$.",
      "SI unit of B is tesla.",
    ],
    leastCountTips: [
      "Ammeter least count should be recorded if current is measured.",
      "Keep the compass needle free; friction hides the true direction.",
      "Do not place the compass on the battery or rheostat.",
    ],
    vivaTraps: [
      {
        question: "How do you identify the north pole of a solenoid?",
        trap: "Guessing from battery colour without a rule.",
        modelAnswer:
          "Use the right-hand grip rule: curl the fingers in the direction of current; the thumb points to the north pole.",
      },
      {
        question: "Why is the field inside a long solenoid uniform?",
        trap: "Saying field lines cancel everywhere.",
        modelAnswer:
          "The turns are closely spaced, so the axial contributions add while radial components cancel, giving a nearly uniform axial field B = μ0 n I.",
      },
      {
        question: "What is the SI unit of magnetic field?",
        trap: "Answering weber or gauss only.",
        modelAnswer:
          "The SI unit is tesla (T). One tesla equals one weber per square metre.",
      },
    ],
    examinerFavorites: [
      "State the right-hand rule.",
      "Difference between magnetic field lines and electric field lines.",
      "Why do field lines never cross?",
    ],
    lab: {
      component: "ElectromagnetismLab",
      explorerId: "lorentz-force",
      title: "Electromagnetism Lab",
      practiceHint:
        "Explore how current and field direction interact, then practise the right-hand rule before the external examiner asks it.",
    },
  },
  {
    slug: "boyles-law",
    title: "Verification of Boyle's Law",
    shortTitle: "Boyle's Law",
    boards: ["punjab", "fbise"],
    grades: ["11"],
    subject: "physics",
    durationMinutes: 30,
    marksHint: "P–V inverse relation at constant temperature",
    summary:
      "Trap a fixed mass of air, vary pressure, record volume, and show that PV is constant at constant temperature.",
    isFree: false,
    apparatus: [
      "Boyle's law apparatus (closed tube with mercury or syringe type)",
      "Barometer / pressure gauge",
      "Thermometer, metre scale",
    ],
    setupChecklist: [
      "Keep temperature constant; do not hold the air column with bare hands for long.",
      "Record atmospheric pressure if a mercury column is used.",
      "Change pressure in steps and wait for the volume to settle.",
      "Tabulate P, V, and PV.",
      "Plot P versus 1/V and show a straight line.",
    ],
    observation: {
      title: "Sample Boyle's law table",
      columns: ["Obs.", "Pressure P (cm Hg)", "Volume V (cm³)", "PV"],
      sampleRows: [
        ["1", "76", "20.0", "1520"],
        ["2", "86", "17.7", "1522"],
        ["3", "96", "15.8", "1517"],
        ["4", "106", "14.3", "1516"],
      ],
      notes: [
        "PV remaining nearly constant verifies Boyle's law.",
        "Temperature must be stated on the table.",
        "A P–1/V graph should be linear through the origin.",
      ],
    },
    formulaGuide: [
      "Boyle's law: $PV = \\text{constant}$ for a fixed mass of gas at constant temperature.",
      "Ideal gas: $PV = nRT$.",
      "Percent spread in PV indicates experimental error.",
    ],
    leastCountTips: [
      "Read volume from the scale with least count 0.1 cm or 0.1 cm³ as marked.",
      "Parallax error in mercury columns is common.",
      "SI unit of pressure is pascal; school apparatus often uses cm Hg.",
    ],
    vivaTraps: [
      {
        question: "State Boyle's law with conditions.",
        trap: "Omitting constant temperature and fixed mass.",
        modelAnswer:
          "For a fixed mass of gas at constant temperature, pressure is inversely proportional to volume: PV = constant.",
      },
      {
        question: "Why must temperature be constant?",
        trap: "No kinetic-theory reason.",
        modelAnswer:
          "If temperature rises, molecular speeds increase and pressure would change even at fixed volume, so PV would not stay constant.",
      },
      {
        question: "What graph verifies Boyle's law?",
        trap: "Plotting P versus V and expecting a straight line.",
        modelAnswer:
          "P versus V is a hyperbola. P versus 1/V is a straight line through the origin.",
      },
    ],
    examinerFavorites: [
      "Write the ideal gas equation.",
      "What is isothermal process?",
      "Why is air treated as an ideal gas in this experiment?",
    ],
    lab: {
      component: "IdealGasCarnotLab",
      explorerId: "ideal-gas",
      title: "Thermodynamics & Carnot Cycle Lab",
      practiceHint:
        "Change P, V, and T in the gas lab and watch which products stay constant on an isotherm before you defend Boyle's law in viva.",
    },
  },
  {
    slug: "logic-gates",
    title: "Verification of Logic Gates and Truth Tables",
    shortTitle: "Logic Gates",
    boards: ["punjab", "fbise"],
    grades: ["10", "12"],
    subject: "computer",
    durationMinutes: 30,
    marksHint: "Truth tables, symbols, and universal gates are viva staples",
    summary:
      "Verify AND, OR, NOT, NAND, NOR, and XOR using trainer kits or circuit diagrams, and write complete truth tables.",
    isFree: false,
    apparatus: [
      "Logic gate trainer or breadboard with ICs (7408, 7432, 7404, 7400, 7402, 7486)",
      "LED indicators, connecting wires, 5 V supply",
      "Practical notebook",
    ],
    setupChecklist: [
      "Identify IC pin 14 as Vcc and pin 7 as ground for standard 14-pin TTL ICs.",
      "Connect inputs to logic switches and outputs to LEDs.",
      "Apply every input combination and record the output.",
      "Draw the IEEE/ANSI symbol beside each truth table.",
      "Verify De Morgan relations if NAND/NOR are given.",
    ],
    observation: {
      title: "Sample AND / OR / NOT truth table extract",
      columns: ["A", "B", "AND", "OR", "NOT A", "NAND", "NOR", "XOR"],
      sampleRows: [
        ["0", "0", "0", "0", "1", "1", "1", "0"],
        ["0", "1", "0", "1", "1", "1", "0", "1"],
        ["1", "0", "0", "1", "0", "1", "0", "1"],
        ["1", "1", "1", "1", "0", "0", "0", "0"],
      ],
      notes: [
        "NAND and NOR are universal gates.",
        "XOR output is 1 only when inputs differ.",
        "LED ON is taken as logic 1.",
      ],
    },
    formulaGuide: [
      "AND: $Y = A \\cdot B$. OR: $Y = A + B$. NOT: $Y = \\overline{A}$.",
      "NAND: $Y = \\overline{A \\cdot B}$. NOR: $Y = \\overline{A + B}$. XOR: $Y = A \\oplus B$.",
      "De Morgan: $\\overline{A+B} = \\overline{A}\\,\\overline{B}$ and $\\overline{AB} = \\overline{A}+\\overline{B}$.",
    ],
    leastCountTips: [
      "This practical is discrete; there is no least count, but every input combination must appear.",
      "A missing row in the truth table loses marks.",
      "Label HIGH/LOW consistently as 1/0.",
    ],
    vivaTraps: [
      {
        question: "Why are NAND and NOR called universal gates?",
        trap: "Saying they are used everywhere, without construction.",
        modelAnswer:
          "Any Boolean function can be built using only NAND gates or only NOR gates. AND, OR, and NOT can all be realised from NAND or from NOR.",
      },
      {
        question: "Write the truth table of XOR.",
        trap: "Giving OR instead of XOR.",
        modelAnswer:
          "XOR is 0,1,1,0 for inputs 00, 01, 10, 11. The output is 1 only when the two inputs are different.",
      },
      {
        question: "What is the Boolean expression of NAND?",
        trap: "Writing A·B without the complement.",
        modelAnswer:
          "NAND is the complement of AND: Y = (A·B)'. It is 0 only when both inputs are 1.",
      },
    ],
    examinerFavorites: [
      "Draw the symbol of NOR.",
      "Implement NOT using NAND only.",
      "Difference between analog and digital signals.",
    ],
    lab: {
      component: "LogicCircuitLab",
      explorerId: "logic-circuits",
      title: "Logic Gates & Boolean Algebra Lab",
      practiceHint:
        "Toggle inputs on the live gate lab, watch the truth table update, and rehearse universal-gate questions.",
    },
  },
  {
    slug: "acid-base-titration",
    title: "Acid–Base Titration: Standardisation of NaOH / HCl",
    shortTitle: "Acid–Base Titration",
    boards: ["punjab", "fbise"],
    grades: ["10", "11", "12"],
    subject: "chemistry",
    durationMinutes: 35,
    marksHint: "Concordant readings, indicator choice, and molarity calculation",
    summary:
      "Titrate a known volume of acid or base, obtain concordant titres, and calculate unknown molarity.",
    isFree: false,
    apparatus: [
      "Burette, pipette, conical flask, funnel",
      "Standard solution, unknown solution, indicator",
      "White tile, wash bottle, clamp stand",
    ],
    setupChecklist: [
      "Rinse burette with the titrant and pipette with the analyte.",
      "Remove the funnel after filling the burette; expel air from the jet.",
      "Pipette 10 or 20 mL into the flask; add 2–3 drops of indicator.",
      "Take a rough reading, then concordant readings within 0.1 mL.",
      "Record initial and final burette readings to two decimal places.",
    ],
    observation: {
      title: "Sample titration table",
      columns: [
        "Obs.",
        "Initial burette (mL)",
        "Final burette (mL)",
        "Titre (mL)",
      ],
      sampleRows: [
        ["Rough", "0.00", "12.40", "12.40"],
        ["1", "0.00", "12.10", "12.10"],
        ["2", "0.00", "12.00", "12.00"],
        ["3", "0.00", "12.10", "12.10"],
      ],
      notes: [
        "Concordant titres: 12.10, 12.00, 12.10 mL; mean ≈ 12.07 mL.",
        "Phenolphthalein: colourless in acid, pink in alkali.",
        "Methyl orange: red in acid, yellow in alkali.",
      ],
    },
    formulaGuide: [
      "For monobasic acid and monoacid base: $M_a V_a = M_b V_b$.",
      "Molarity $M = n / V$ with V in litres.",
      "Strength in g L⁻¹ = molarity × molar mass.",
    ],
    leastCountTips: [
      "Burette least count is 0.1 mL; readings are estimated to 0.01 mL in many board notebooks, but 0.1 mL is the instrument L.C.",
      "Read the lower meniscus at eye level.",
      "Never blow the last drop from a pipette unless it is a blow-out pipette.",
    ],
    vivaTraps: [
      {
        question: "Why is the last drop of titre added carefully?",
        trap: "Only saying 'to get a good colour'.",
        modelAnswer:
          "Near the end point a single drop can overshoot. A sharp, persistent colour change marks equivalence, so the titre stays accurate.",
      },
      {
        question: "Why is phenolphthalein used for strong acid–strong base titration?",
        trap: "Unable to mention pH range.",
        modelAnswer:
          "Phenolphthalein changes colour around pH 8.2–10, which lies on the steep portion of a strong acid–strong base curve, giving a sharp end point.",
      },
      {
        question: "What are concordant readings?",
        trap: "Calling any two readings concordant.",
        modelAnswer:
          "Concordant readings agree within 0.1 mL. Their mean is used in the calculation.",
      },
    ],
    examinerFavorites: [
      "Define end point and equivalence point.",
      "Why is a white tile placed under the flask?",
      "What is a standard solution?",
    ],
    lab: {
      component: "AcidBaseTitrationLab",
      explorerId: "titration-lab",
      title: "Acid–Base Titration Lab",
      practiceHint:
        "Add titrant in the virtual lab, watch the pH curve, and connect the steep jump to the indicator end point.",
    },
  },
  {
    slug: "rate-of-reaction",
    title: "Effect of Concentration / Temperature on Rate of Reaction",
    shortTitle: "Rate of Reaction",
    boards: ["punjab", "fbise"],
    grades: ["11", "12"],
    subject: "chemistry",
    durationMinutes: 30,
    marksHint: "Collision theory explanation is required in viva",
    summary:
      "Measure how concentration or temperature changes the time for a reaction such as thiosulphate and acid, then interpret rate.",
    isFree: false,
    apparatus: [
      "Sodium thiosulphate, dilute HCl",
      "Conical flask, measuring cylinders, stopwatch",
      "White paper with a cross, thermometer, water bath",
    ],
    setupChecklist: [
      "Mark a cross on paper and place the flask on it.",
      "Mix fixed volumes and start the stopwatch immediately.",
      "Stop when the cross just disappears.",
      "Repeat for different concentrations or temperatures.",
      "Plot 1/t against concentration as a measure of rate.",
    ],
    observation: {
      title: "Sample thiosulphate rate table",
      columns: ["Obs.", "Volume of Na2S2O3 (mL)", "Water (mL)", "Time t (s)", "1/t (s⁻¹)"],
      sampleRows: [
        ["1", "50", "0", "42", "0.024"],
        ["2", "40", "10", "55", "0.018"],
        ["3", "30", "20", "78", "0.013"],
        ["4", "20", "30", "120", "0.008"],
      ],
      notes: [
        "Rate is taken as proportional to 1/t.",
        "Higher concentration shortens the time and increases rate.",
        "Temperature runs must keep concentration fixed.",
      ],
    },
    formulaGuide: [
      "Average rate ≈ 1/t when the same amount of sulphur is produced.",
      "Rate law sketch: rate increases with concentration of reactants.",
      "Arrhenius idea: higher T increases the fraction of effective collisions.",
    ],
    leastCountTips: [
      "Stopwatch least count is 0.1 s or 0.01 s.",
      "Cylinder least count is usually 1 mL; keep volumes consistent.",
      "The disappearing-cross judgement is a source of random error; repeat runs.",
    ],
    vivaTraps: [
      {
        question: "Why does rate increase with concentration?",
        trap: "Saying particles become bigger.",
        modelAnswer:
          "Higher concentration means more particles per unit volume, so collision frequency increases and the reaction is faster.",
      },
      {
        question: "Why is 1/t used as a measure of rate?",
        trap: "Unable to relate time and rate.",
        modelAnswer:
          "The experiment produces the same amount of sulphur each time. Rate is change per unit time, so a shorter time means a higher rate; 1/t is proportional to rate.",
      },
      {
        question: "What is a catalyst?",
        trap: "Saying it is used up in the reaction.",
        modelAnswer:
          "A catalyst changes the rate by providing an alternative path of lower activation energy and is not consumed in the net reaction.",
      },
    ],
    examinerFavorites: [
      "Define activation energy.",
      "State collision theory.",
      "How does surface area affect rate?",
    ],
    lab: {
      component: "ChemicalKineticsLab",
      explorerId: "chemical-kinetics",
      title: "Chemical Kinetics Lab",
      practiceHint:
        "Change concentration and temperature in the kinetics lab and watch the rate curve before explaining collision theory to the examiner.",
    },
  },
  {
    slug: "chemical-equilibrium",
    title: "Study of Equilibrium Shifts (Le Chatelier)",
    shortTitle: "Chemical Equilibrium",
    boards: ["punjab", "fbise"],
    grades: ["11", "12"],
    subject: "chemistry",
    durationMinutes: 30,
    marksHint: "Kc expression and direction of shift must be precise",
    summary:
      "Observe how concentration, temperature, or common-ion effects shift a reversible system, and write the equilibrium constant.",
    isFree: false,
    apparatus: [
      "Iron(III) chloride and potassium thiocyanate or cobalt chloride system",
      "Test tubes, droppers, water baths",
      "Ice and warm water",
    ],
    setupChecklist: [
      "Prepare the equilibrium mixture and note the initial colour.",
      "Add a reactant or product and record the colour change.",
      "Warm and cool the tube if the reaction is exo/endothermic.",
      "Write the balanced reversible equation.",
      "Predict the shift using Le Chatelier's principle.",
    ],
    observation: {
      title: "Sample equilibrium observation",
      columns: ["Stress", "Observation", "Shift", "Reason"],
      sampleRows: [
        ["Add Fe³⁺", "Deeper red", "Forward", "Consumes added reactant"],
        ["Add SCN⁻", "Deeper red", "Forward", "More product favoured"],
        ["Heat (endothermic forward)", "Colour intensifies", "Forward", "System absorbs heat"],
      ],
      notes: [
        "Kc depends on temperature, not on concentration.",
        "A catalyst speeds both directions equally and does not change Kc.",
        "Colour intensity is a qualitative measure of [FeSCN]²⁺.",
      ],
    },
    formulaGuide: [
      "For $aA + bB \\rightleftharpoons cC + dD$, $K_c = [C]^c [D]^d / ([A]^a [B]^b)$.",
      "Le Chatelier: a system at equilibrium opposes an imposed change.",
      "Kp and Kc are related by $K_p = K_c (RT)^{\\Delta n}$.",
    ],
    leastCountTips: [
      "This is largely qualitative; record colour and temperature carefully.",
      "Use the same volumes for comparison tubes.",
      "State temperature because K depends on T.",
    ],
    vivaTraps: [
      {
        question: "Does a catalyst change Kc?",
        trap: "Saying yes because the reaction becomes faster.",
        modelAnswer:
          "No. A catalyst increases the rates of forward and reverse reactions equally. Equilibrium is reached sooner, but Kc and the equilibrium composition stay the same.",
      },
      {
        question: "What happens to Kc if temperature changes?",
        trap: "Saying Kc never changes.",
        modelAnswer:
          "Kc is constant only at a given temperature. For an endothermic forward reaction, raising T increases Kc.",
      },
      {
        question: "Write Kc for N2 + 3H2 ⇌ 2NH3.",
        trap: "Forgetting powers or putting products in the denominator.",
        modelAnswer:
          "Kc = [NH3]² / ([N2][H2]³). Pure solids and liquids are omitted, but this gas-phase example includes all species.",
      },
    ],
    examinerFavorites: [
      "State Le Chatelier's principle.",
      "Difference between Kc and Kp.",
      "What is dynamic equilibrium?",
    ],
    lab: {
      component: "ChemicalEquilibriumLab",
      explorerId: "chemical-equilibrium",
      title: "Le Chatelier Equilibrium Lab",
      practiceHint:
        "Apply concentration and temperature stresses in the lab and predict the shift before the examiner asks.",
    },
  },
  {
    slug: "salt-analysis",
    title: "Qualitative Salt Analysis: Acidic and Basic Radicals",
    shortTitle: "Salt Analysis",
    boards: ["punjab", "fbise"],
    grades: ["11", "12"],
    subject: "chemistry",
    durationMinutes: 40,
    marksHint: "Systematic tests, original solution, and confirmatory tests",
    summary:
      "Identify acidic and basic radicals of an inorganic salt using preliminary tests, group reagents, and confirmatory tests.",
    isFree: false,
    apparatus: [
      "Given salt, test tubes, boiling tube",
      "Dilute and concentrated acids, NaOH, NH4OH",
      "Group reagents, burner, platinum wire / glass rod",
    ],
    setupChecklist: [
      "Note colour, smell, and solubility.",
      "Perform dry tests: heating, flame, charcoal cavity if required.",
      "Prepare original solution for wet tests.",
      "Test acidic radicals first, then basic radicals by group.",
      "Write observation and inference in two columns; finish with a confirmatory test.",
    ],
    observation: {
      title: "Sample salt-analysis extract",
      columns: ["Experiment", "Observation", "Inference"],
      sampleRows: [
        ["Salt + dil. HCl", "Brisk effervescence; gas turns lime water milky", "CO3²⁻ present"],
        ["Flame test", "Brick-red flame", "Ca²⁺ indicated"],
        ["Original solution + ammonium oxalate", "White precipitate", "Ca²⁺ confirmed"],
      ],
      notes: [
        "Never write inference without a matching observation.",
        "Confirmatory tests carry separate marks.",
        "Keep the notebook in the official three-column format.",
      ],
    },
    formulaGuide: [
      "Carbonate + acid: $CO_3^{2-} + 2H^+ \\rightarrow CO_2 + H_2O$.",
      "Lime water: $Ca(OH)_2 + CO_2 \\rightarrow CaCO_3 + H_2O$.",
      "Group separation depends on solubility products of chlorides, sulphides, hydroxides, and carbonates.",
    ],
    leastCountTips: [
      "This practical is qualitative; cleanliness of tubes replaces least count.",
      "Use small quantities; excess reagent can mask a precipitate.",
      "Heat gently and point the tube away from yourself.",
    ],
    vivaTraps: [
      {
        question: "Why is original solution prepared?",
        trap: "Saying it is only for dilution.",
        modelAnswer:
          "Wet tests for radicals are performed on a clear aqueous solution of the salt, called the original solution, so that ions are free to react.",
      },
      {
        question: "How will you confirm carbonate?",
        trap: "Stopping at effervescence without the lime-water test.",
        modelAnswer:
          "Dilute HCl gives brisk effervescence of CO2. The gas turns lime water milky due to formation of CaCO3.",
      },
      {
        question: "Why is concentrated H2SO4 used in the nitrate test?",
        trap: "No mention of brown fumes.",
        modelAnswer:
          "Nitrate with concentrated H2SO4 produces nitric acid vapours; with copper turnings, brown NO2 fumes confirm nitrate.",
      },
    ],
    examinerFavorites: [
      "What is a radical?",
      "Difference between a precipitate and a residue.",
      "Why is NH4Cl added before NH4OH in group III?",
    ],
  },
  {
    slug: "mendelian-inheritance",
    title: "Mendelian Inheritance using Seeds / Punnett Squares",
    shortTitle: "Mendelian Genetics",
    boards: ["punjab", "fbise"],
    grades: ["10", "12"],
    subject: "biology",
    durationMinutes: 30,
    marksHint: "Phenotypic ratio and genotype notation are marked strictly",
    summary:
      "Count contrasting seed or bead traits, compare observed ratios with 3:1 or 9:3:3:1, and explain dominance.",
    isFree: false,
    apparatus: [
      "Pea seeds, maize cobs, or coloured beads",
      "Tray, forceps, calculator",
      "Practical notebook",
    ],
    setupChecklist: [
      "Define the contrasting characters clearly.",
      "Count a sufficiently large sample.",
      "Tabulate observed numbers and percentages.",
      "Draw the Punnett square for the stated cross.",
      "Compare observed and expected ratios; mention chance deviation.",
    ],
    observation: {
      title: "Sample monohybrid count",
      columns: ["Character", "Observed number", "Expected ratio", "Observed ratio"],
      sampleRows: [
        ["Yellow seeds", "78", "3", "3.12"],
        ["Green seeds", "25", "1", "1.00"],
        ["Total", "103", "4", "—"],
      ],
      notes: [
        "A 3:1 ratio supports a monohybrid heterozygous cross.",
        "Small samples deviate more from the ideal ratio.",
        "Write genotypes as TT, Tt, tt, not only phenotypes.",
      ],
    },
    formulaGuide: [
      "Monohybrid heterozygous cross: phenotypic ratio 3:1; genotypic ratio 1:2:1.",
      "Dihybrid cross: 9:3:3:1.",
      "Test cross of a monohybrid: 1:1.",
    ],
    leastCountTips: [
      "Count every individual; do not estimate.",
      "Percent = (number / total) × 100.",
      "State the generation: P, F1, or F2.",
    ],
    vivaTraps: [
      {
        question: "State the law of segregation.",
        trap: "Mixing it with independent assortment.",
        modelAnswer:
          "Allele pairs separate during gamete formation, so each gamete receives only one allele of a gene.",
      },
      {
        question: "Why is a 3:1 ratio not always exact in a small sample?",
        trap: "Saying Mendel was wrong.",
        modelAnswer:
          "Fertilisation is random. In a small sample, chance deviation from 3:1 is expected; larger samples approach the ideal ratio.",
      },
      {
        question: "What is a test cross?",
        trap: "Calling any F2 cross a test cross.",
        modelAnswer:
          "A test cross mates an organism of unknown genotype with a homozygous recessive. Offspring ratios reveal whether the unknown parent was homozygous or heterozygous.",
      },
    ],
    examinerFavorites: [
      "Define allele, phenotype, and genotype.",
      "Why did Mendel use pea plants?",
      "Difference between dominant and recessive.",
    ],
    lab: {
      component: "MendelianGeneticsLab",
      explorerId: "mendelian-genetics",
      title: "Punnett Squares & Inheritance Lab",
      practiceHint:
        "Build mono- and dihybrid crosses in the genetics lab and rehearse 3:1 and 9:3:3:1 explanations.",
    },
  },
  {
    slug: "enzyme-activity",
    title: "Effect of Temperature / pH on Enzyme Activity",
    shortTitle: "Enzyme Activity",
    boards: ["punjab", "fbise"],
    grades: ["11", "12"],
    subject: "biology",
    durationMinutes: 30,
    marksHint: "Optimum temperature and denaturation are viva favourites",
    summary:
      "Investigate how temperature or pH changes the activity of an enzyme such as amylase or catalase, and explain the optimum.",
    isFree: false,
    apparatus: [
      "Amylase or catalase source, starch or hydrogen peroxide",
      "Iodine, buffer solutions, water baths, thermometer",
      "Test tubes, droppers, stopwatch",
    ],
    setupChecklist: [
      "Prepare enzyme and substrate at the stated concentrations.",
      "Equilibrate tubes at each temperature before mixing.",
      "Time the disappearance of starch or the production of oxygen.",
      "Keep pH fixed when testing temperature, and vice versa.",
      "Plot activity versus temperature or pH.",
    ],
    observation: {
      title: "Sample amylase temperature table",
      columns: ["Obs.", "Temperature (°C)", "Time for starch to disappear (s)", "Activity (1/t)"],
      sampleRows: [
        ["1", "10", "180", "0.006"],
        ["2", "25", "70", "0.014"],
        ["3", "37", "35", "0.029"],
        ["4", "60", "no disappearance", "≈ 0"],
      ],
      notes: [
        "Human enzymes typically peak near 37 °C.",
        "Above the optimum, denaturation reduces activity sharply.",
        "Iodine remaining blue-black means starch is still present.",
      ],
    },
    formulaGuide: [
      "Activity is often taken as proportional to 1/t.",
      "Michaelis–Menten idea: rate rises with substrate until Vmax.",
      "Q10: many reactions roughly double for a 10 °C rise until denaturation begins.",
    ],
    leastCountTips: [
      "Thermometer least count is usually 1 °C; keep the bulb in the bath, not touching glass.",
      "Stopwatch least count should be recorded.",
      "Use the same end-point criterion for every tube.",
    ],
    vivaTraps: [
      {
        question: "Why does enzyme activity fall above the optimum temperature?",
        trap: "Saying the enzyme is killed like a living organism.",
        modelAnswer:
          "High temperature breaks hydrogen bonds and other interactions that maintain the tertiary structure. The active site changes shape, so the enzyme denatures and activity falls.",
      },
      {
        question: "What is an active site?",
        trap: "Calling it any part of the enzyme.",
        modelAnswer:
          "The active site is the specific region of the enzyme where the substrate binds and catalysis occurs. Its shape is complementary to the substrate.",
      },
      {
        question: "How does pH affect enzymes?",
        trap: "Saying all enzymes work best at pH 7.",
        modelAnswer:
          "pH changes the ionisation of active-site residues. Each enzyme has an optimum pH; pepsin is acidic, salivary amylase is near neutral.",
      },
    ],
    examinerFavorites: [
      "Define enzyme and substrate.",
      "Lock-and-key versus induced fit.",
      "Give one example of an enzyme and its substrate.",
    ],
    lab: {
      component: "EnzymeKineticsLab",
      explorerId: "enzyme-kinetics",
      title: "Michaelis–Menten Enzyme Lab",
      practiceHint:
        "Change substrate concentration and watch saturation, then connect Vmax and denaturation to board viva questions.",
    },
  },
  {
    slug: "dna-observation",
    title: "Observation of DNA / Mitosis Slides and Central Dogma",
    shortTitle: "DNA & Cell Division",
    boards: ["punjab", "fbise"],
    grades: ["12"],
    subject: "biology",
    durationMinutes: 30,
    marksHint: "Slide identification and transcription/translation terms",
    summary:
      "Identify stages of mitosis on prepared slides or extract crude DNA, and explain replication, transcription, and translation.",
    isFree: false,
    apparatus: [
      "Prepared mitosis slides or onion root tips",
      "Microscope, slides, coverslips, stain",
      "Banana or onion for crude DNA extraction (if assigned)",
    ],
    setupChecklist: [
      "Start with low power, then switch to high power.",
      "Identify interphase, prophase, metaphase, anaphase, and telophase.",
      "Draw labelled diagrams with magnification.",
      "If extracting DNA, chill ethanol and spool the fibres on a glass rod.",
      "Relate chromosome behaviour to DNA replication.",
    ],
    observation: {
      title: "Sample mitosis identification table",
      columns: ["Stage", "Key observation", "Chromosome behaviour"],
      sampleRows: [
        ["Prophase", "Chromatin condenses; nuclear envelope fades", "Chromosomes become visible"],
        ["Metaphase", "Chromosomes line up at the equator", "Spindle attached to centromeres"],
        ["Anaphase", "Sister chromatids move apart", "Chromatids become daughter chromosomes"],
        ["Telophase", "Two nuclei reform", "Chromosomes decondense"],
      ],
      notes: [
        "Onion root-tip squash is the usual board slide.",
        "Drawings must be labelled and titled.",
        "Magnification = eyepiece × objective.",
      ],
    },
    formulaGuide: [
      "DNA replication is semi-conservative.",
      "Transcription: DNA → mRNA. Translation: mRNA → polypeptide.",
      "A codon is a triplet of mRNA bases coding for one amino acid.",
    ],
    leastCountTips: [
      "Record microscope magnification, not a length least count, unless an eyepiece graticule is used.",
      "Do not use coarse focus on high power.",
      "Keep drawings in pencil with clear labels.",
    ],
    vivaTraps: [
      {
        question: "Why is DNA replication called semi-conservative?",
        trap: "Saying half the DNA is destroyed.",
        modelAnswer:
          "Each daughter DNA molecule keeps one parental strand and synthesises one new strand, so half of the parental molecule is conserved in each copy.",
      },
      {
        question: "Differentiate transcription and translation.",
        trap: "Using the two words interchangeably.",
        modelAnswer:
          "Transcription copies a gene from DNA into mRNA in the nucleus. Translation reads mRNA codons at the ribosome to assemble a polypeptide.",
      },
      {
        question: "What is the role of the centromere in mitosis?",
        trap: "Calling it the site of protein synthesis.",
        modelAnswer:
          "The centromere holds sister chromatids together and is the attachment point for spindle fibres that pull chromatids apart in anaphase.",
      },
    ],
    examinerFavorites: [
      "Name the four DNA bases.",
      "What is a gene?",
      "Difference between haploid and diploid.",
    ],
    lab: {
      component: "DnaTranscriptionLab",
      explorerId: "dna-transcription",
      title: "DNA Transcription & Codons Lab",
      practiceHint:
        "Transcribe a DNA strand into mRNA and read codons in the lab, then use that sequence language in the viva.",
    },
  },
];

export function getPracticalBySlug(slug: string): Practical | undefined {
  return PRACTICALS.find((item) => item.slug === slug);
}

export function isFreePractical(slug: string): boolean {
  return (FREE_PRACTICAL_SLUGS as readonly string[]).includes(slug);
}

export function filterPracticals(filters: {
  board?: PracticalBoard | "all";
  grade?: PracticalGrade | "all";
  subject?: PracticalSubject | "all";
}): Practical[] {
  return PRACTICALS.filter((item) => {
    if (filters.board && filters.board !== "all" && !item.boards.includes(filters.board)) {
      return false;
    }
    if (filters.grade && filters.grade !== "all" && !item.grades.includes(filters.grade)) {
      return false;
    }
    if (filters.subject && filters.subject !== "all" && item.subject !== filters.subject) {
      return false;
    }
    return true;
  });
}
