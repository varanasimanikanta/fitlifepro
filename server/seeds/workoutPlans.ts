import { WorkoutPlan } from "../../src/types.ts";

export const COMPREHENSIVE_WORKOUT_PLANS: WorkoutPlan[] = [
  {
    "id": "plan_beginner_full_body",
    "title": "3-Day Full Body Functional Foundation",
    "description": "A scientifically structured introduction to fundamental multi-joint compound movement patterns, designed to build core stability, functional strength, and prime the nervous system with zero joint burnout.",
    "tier": "Beginner",
    "goal": "General Fitness",
    "durationWeeks": 8,
    "daysPerWeek": 3,
    "totalWorkouts": 24,
    "estimatedMinutesPerSession": 45,
    "featuredImage": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Full Body Compound A (Squat, Bench, Row Focus)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_barbell_bench_press",
          "ex_seated_cable_row",
          "ex_barbell_bicep_curl",
          "ex_hanging_leg_raise"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Active Mobility & Recovery Walk",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Full Body Compound B (Hinge, Overhead, Pull Focus)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift_rdl",
          "ex_overhead_barbell_press",
          "ex_pull_ups",
          "ex_tricep_cable_pushdown",
          "ex_farmers_walk"
        ]
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Active Rest & Recovery",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Full Body Compound C (Unilateral, Hypertrophy & Core)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_bulgarian_split_squat",
          "ex_incline_dumbbell_press",
          "ex_face_pulls",
          "ex_standing_calf_raise",
          "ex_ab_wheel_rollout"
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Weekend Outdoor Cardio / Recreation",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Full Rest & Nutrition Prep",
        "isRestDay": true,
        "exerciseIds": []
      }
    ],
    "name": "3-Day Full Body Functional Foundation",
    "level": "Beginner",
    "fitnessLevel": "Beginner",
    "splitType": "3 Days / Week (General Fitness)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Full Body Compound A (Squat, Bench, Row Focus)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_barbell_bench_press",
          "ex_seated_cable_row",
          "ex_barbell_bicep_curl",
          "ex_hanging_leg_raise"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
            "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 150
          },
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Flat Bench Press",
            "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_seated_cable_row",
            "exerciseName": "Seated Cable Row (Close Grip V-Bar)",
            "targetMuscle": "Mid-Back & Lower Lats Thickness",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          },
          {
            "exerciseId": "ex_barbell_bicep_curl",
            "exerciseName": "Standing Barbell / EZ-Bar Bicep Curl",
            "targetMuscle": "Biceps Brachii (Short & Long Heads)",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_hanging_leg_raise",
            "exerciseName": "Hanging Leg Raise (Captain / Bar)",
            "targetMuscle": "Lower Rectus Abdominis",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Active Mobility & Recovery Walk",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Full Body Compound B (Hinge, Overhead, Pull Focus)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift_rdl",
          "ex_overhead_barbell_press",
          "ex_pull_ups",
          "ex_tricep_cable_pushdown",
          "ex_farmers_walk"
        ],
        "exercises": [
          {
            "exerciseId": "ex_romanian_deadlift_rdl",
            "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
            "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_overhead_barbell_press",
            "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
            "targetMuscle": "Anterior & Medial Deltoids",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_pull_ups",
            "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
            "targetMuscle": "Latissimus Dorsi (Lats Width)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_tricep_cable_pushdown",
            "exerciseName": "Cable Triceps Rope Pushdown",
            "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_farmers_walk",
            "exerciseName": "Heavy Farmers Walk Carry",
            "targetMuscle": "Trapezius, Core & Grip Strength",
            "sets": 4,
            "reps": "40 meters",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Active Rest & Recovery",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Full Body Compound C (Unilateral, Hypertrophy & Core)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_bulgarian_split_squat",
          "ex_incline_dumbbell_press",
          "ex_face_pulls",
          "ex_standing_calf_raise",
          "ex_ab_wheel_rollout"
        ],
        "exercises": [
          {
            "exerciseId": "ex_bulgarian_split_squat",
            "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
            "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
            "sets": 3,
            "reps": "10-12 / leg",
            "restSec": 90
          },
          {
            "exerciseId": "ex_incline_dumbbell_press",
            "exerciseName": "Incline Dumbbell Chest Press",
            "targetMuscle": "Upper Chest (Clavicular Head)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_face_pulls",
            "exerciseName": "Cable Face Pulls with External Rotation",
            "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
            "sets": 3,
            "reps": "15-20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_standing_calf_raise",
            "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
            "targetMuscle": "Gastrocnemius & Soleus",
            "sets": 4,
            "reps": "15-20",
            "restSec": 45
          },
          {
            "exerciseId": "ex_ab_wheel_rollout",
            "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
            "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          }
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Weekend Outdoor Cardio / Recreation",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Full Rest & Nutrition Prep",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
        "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 150
      },
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Flat Bench Press",
        "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_seated_cable_row",
        "exerciseName": "Seated Cable Row (Close Grip V-Bar)",
        "targetMuscle": "Mid-Back & Lower Lats Thickness",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_barbell_bicep_curl",
        "exerciseName": "Standing Barbell / EZ-Bar Bicep Curl",
        "targetMuscle": "Biceps Brachii (Short & Long Heads)",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_hanging_leg_raise",
        "exerciseName": "Hanging Leg Raise (Captain / Bar)",
        "targetMuscle": "Lower Rectus Abdominis",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_romanian_deadlift_rdl",
        "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
        "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_overhead_barbell_press",
        "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
        "targetMuscle": "Anterior & Medial Deltoids",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_pull_ups",
        "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
        "targetMuscle": "Latissimus Dorsi (Lats Width)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_tricep_cable_pushdown",
        "exerciseName": "Cable Triceps Rope Pushdown",
        "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_farmers_walk",
        "exerciseName": "Heavy Farmers Walk Carry",
        "targetMuscle": "Trapezius, Core & Grip Strength",
        "sets": 4,
        "reps": "40 meters",
        "restSec": 60
      },
      {
        "exerciseId": "ex_bulgarian_split_squat",
        "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
        "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
        "sets": 3,
        "reps": "10-12 / leg",
        "restSec": 90
      },
      {
        "exerciseId": "ex_incline_dumbbell_press",
        "exerciseName": "Incline Dumbbell Chest Press",
        "targetMuscle": "Upper Chest (Clavicular Head)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_face_pulls",
        "exerciseName": "Cable Face Pulls with External Rotation",
        "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
        "sets": 3,
        "reps": "15-20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_standing_calf_raise",
        "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
        "targetMuscle": "Gastrocnemius & Soleus",
        "sets": 4,
        "reps": "15-20",
        "restSec": 45
      },
      {
        "exerciseId": "ex_ab_wheel_rollout",
        "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
        "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      }
    ],
    "nutritionTips": [
      "Target 1.8g - 2.2g protein per kilogram of body mass to maximize muscle protein synthesis.",
      "Maintain caloric balance according to your athletic goal with complex carbs and healthy fats.",
      "Take 30-40g whey protein or essential aminos within 60 minutes after workout."
    ],
    "recoveryProtocol": [
      "Ensure 7.5 - 9.0 hours of sound sleep for neurological restoration and muscular recovery.",
      "Perform 5-10 minutes of active stretching, mobility work, and foam rolling post-session.",
      "Hydrate with at least 3-4 liters of water and key electrolytes throughout the day."
    ]
  },
  {
    "id": "plan_intermediate_upper_lower",
    "title": "4-Day Upper / Lower Hypertrophy Split",
    "description": "The golden standard of muscle building and body recomposition. Hits every major muscle group twice per week with optimal recovery cycles and varying mechanical tension and fatigue curves.",
    "tier": "Intermediate",
    "goal": "Muscle Building",
    "durationWeeks": 12,
    "daysPerWeek": 4,
    "totalWorkouts": 48,
    "estimatedMinutesPerSession": 60,
    "featuredImage": "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80",
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Upper Body A (Heavy Chest, Lats & Shoulders)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_barbell_bent_over_row",
          "ex_overhead_barbell_press",
          "ex_incline_hammer_curl",
          "ex_skull_crushers"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Lower Body A (Squat, Hamstrings & Calves)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_romanian_deadlift_rdl",
          "ex_barbell_hip_thrust",
          "ex_standing_calf_raise",
          "ex_hanging_leg_raise"
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Midweek Active Recovery & Zone 2 Cardio",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Upper Body B (Incline Hypertrophy, Mid-Back & Arms)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_incline_dumbbell_press",
          "ex_pull_ups",
          "ex_dumbbell_lateral_raise",
          "ex_face_pulls",
          "ex_cable_crossover_fly",
          "ex_tricep_cable_pushdown"
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Lower Body B (Deadlift & Unilateral Leg Sculpt)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_bulgarian_split_squat",
          "ex_barbell_hip_thrust",
          "ex_ab_wheel_rollout",
          "ex_kettlebell_swing"
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Rest & Myofascial Foam Rolling",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Weekly Strategy Review & Meal Prep",
        "isRestDay": true,
        "exerciseIds": []
      }
    ],
    "name": "4-Day Upper / Lower Hypertrophy Split",
    "level": "Intermediate",
    "fitnessLevel": "Intermediate",
    "splitType": "4 Days / Week (Muscle Building)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Upper Body A (Heavy Chest, Lats & Shoulders)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_barbell_bent_over_row",
          "ex_overhead_barbell_press",
          "ex_incline_hammer_curl",
          "ex_skull_crushers"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Flat Bench Press",
            "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_barbell_bent_over_row",
            "exerciseName": "Barbell Bent-Over Row (Pendlay / Overhand)",
            "targetMuscle": "Mid-Back (Rhomboids & Mid-Traps)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_overhead_barbell_press",
            "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
            "targetMuscle": "Anterior & Medial Deltoids",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_incline_hammer_curl",
            "exerciseName": "Incline Dumbbell Hammer Curl",
            "targetMuscle": "Brachialis & Long Head Bicep Peak",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_skull_crushers",
            "exerciseName": "Lying EZ-Bar Skull Crushers (Triceps Extension)",
            "targetMuscle": "Triceps Brachii (Long Head)",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Lower Body A (Squat, Hamstrings & Calves)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_romanian_deadlift_rdl",
          "ex_barbell_hip_thrust",
          "ex_standing_calf_raise",
          "ex_hanging_leg_raise"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
            "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 150
          },
          {
            "exerciseId": "ex_romanian_deadlift_rdl",
            "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
            "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_barbell_hip_thrust",
            "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
            "targetMuscle": "Gluteus Maximus",
            "sets": 4,
            "reps": "10-12",
            "restSec": 90
          },
          {
            "exerciseId": "ex_standing_calf_raise",
            "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
            "targetMuscle": "Gastrocnemius & Soleus",
            "sets": 4,
            "reps": "15-20",
            "restSec": 45
          },
          {
            "exerciseId": "ex_hanging_leg_raise",
            "exerciseName": "Hanging Leg Raise (Captain / Bar)",
            "targetMuscle": "Lower Rectus Abdominis",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Midweek Active Recovery & Zone 2 Cardio",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Upper Body B (Incline Hypertrophy, Mid-Back & Arms)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_incline_dumbbell_press",
          "ex_pull_ups",
          "ex_dumbbell_lateral_raise",
          "ex_face_pulls",
          "ex_cable_crossover_fly",
          "ex_tricep_cable_pushdown"
        ],
        "exercises": [
          {
            "exerciseId": "ex_incline_dumbbell_press",
            "exerciseName": "Incline Dumbbell Chest Press",
            "targetMuscle": "Upper Chest (Clavicular Head)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_pull_ups",
            "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
            "targetMuscle": "Latissimus Dorsi (Lats Width)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_dumbbell_lateral_raise",
            "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
            "targetMuscle": "Lateral Deltoids (Shoulder Width)",
            "sets": 4,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_face_pulls",
            "exerciseName": "Cable Face Pulls with External Rotation",
            "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
            "sets": 3,
            "reps": "15-20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_cable_crossover_fly",
            "exerciseName": "Standing Cable Chest Fly / Crossover",
            "targetMuscle": "Pectoralis Major (Sternal & Inner Squeeze)",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_tricep_cable_pushdown",
            "exerciseName": "Cable Triceps Rope Pushdown",
            "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Lower Body B (Deadlift & Unilateral Leg Sculpt)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_bulgarian_split_squat",
          "ex_barbell_hip_thrust",
          "ex_ab_wheel_rollout",
          "ex_kettlebell_swing"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_deadlift",
            "exerciseName": "Conventional Barbell Deadlift",
            "targetMuscle": "Erector Spinae & Posterior Chain",
            "sets": 4,
            "reps": "5",
            "restSec": 180
          },
          {
            "exerciseId": "ex_bulgarian_split_squat",
            "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
            "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
            "sets": 3,
            "reps": "10-12 / leg",
            "restSec": 90
          },
          {
            "exerciseId": "ex_barbell_hip_thrust",
            "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
            "targetMuscle": "Gluteus Maximus",
            "sets": 4,
            "reps": "10-12",
            "restSec": 90
          },
          {
            "exerciseId": "ex_ab_wheel_rollout",
            "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
            "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          },
          {
            "exerciseId": "ex_kettlebell_swing",
            "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
            "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
            "sets": 4,
            "reps": "20",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Rest & Myofascial Foam Rolling",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Weekly Strategy Review & Meal Prep",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Flat Bench Press",
        "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_barbell_bent_over_row",
        "exerciseName": "Barbell Bent-Over Row (Pendlay / Overhand)",
        "targetMuscle": "Mid-Back (Rhomboids & Mid-Traps)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_overhead_barbell_press",
        "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
        "targetMuscle": "Anterior & Medial Deltoids",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_incline_hammer_curl",
        "exerciseName": "Incline Dumbbell Hammer Curl",
        "targetMuscle": "Brachialis & Long Head Bicep Peak",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_skull_crushers",
        "exerciseName": "Lying EZ-Bar Skull Crushers (Triceps Extension)",
        "targetMuscle": "Triceps Brachii (Long Head)",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
        "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 150
      },
      {
        "exerciseId": "ex_romanian_deadlift_rdl",
        "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
        "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_barbell_hip_thrust",
        "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
        "targetMuscle": "Gluteus Maximus",
        "sets": 4,
        "reps": "10-12",
        "restSec": 90
      },
      {
        "exerciseId": "ex_standing_calf_raise",
        "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
        "targetMuscle": "Gastrocnemius & Soleus",
        "sets": 4,
        "reps": "15-20",
        "restSec": 45
      },
      {
        "exerciseId": "ex_hanging_leg_raise",
        "exerciseName": "Hanging Leg Raise (Captain / Bar)",
        "targetMuscle": "Lower Rectus Abdominis",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_incline_dumbbell_press",
        "exerciseName": "Incline Dumbbell Chest Press",
        "targetMuscle": "Upper Chest (Clavicular Head)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_pull_ups",
        "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
        "targetMuscle": "Latissimus Dorsi (Lats Width)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_dumbbell_lateral_raise",
        "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
        "targetMuscle": "Lateral Deltoids (Shoulder Width)",
        "sets": 4,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_face_pulls",
        "exerciseName": "Cable Face Pulls with External Rotation",
        "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
        "sets": 3,
        "reps": "15-20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_cable_crossover_fly",
        "exerciseName": "Standing Cable Chest Fly / Crossover",
        "targetMuscle": "Pectoralis Major (Sternal & Inner Squeeze)",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_tricep_cable_pushdown",
        "exerciseName": "Cable Triceps Rope Pushdown",
        "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_deadlift",
        "exerciseName": "Conventional Barbell Deadlift",
        "targetMuscle": "Erector Spinae & Posterior Chain",
        "sets": 4,
        "reps": "5",
        "restSec": 180
      },
      {
        "exerciseId": "ex_bulgarian_split_squat",
        "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
        "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
        "sets": 3,
        "reps": "10-12 / leg",
        "restSec": 90
      },
      {
        "exerciseId": "ex_barbell_hip_thrust",
        "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
        "targetMuscle": "Gluteus Maximus",
        "sets": 4,
        "reps": "10-12",
        "restSec": 90
      },
      {
        "exerciseId": "ex_ab_wheel_rollout",
        "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
        "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_kettlebell_swing",
        "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
        "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
        "sets": 4,
        "reps": "20",
        "restSec": 60
      }
    ],
    "nutritionTips": [
      "Target 1.8g - 2.2g protein per kilogram of body mass to maximize muscle protein synthesis.",
      "Maintain caloric balance according to your athletic goal with complex carbs and healthy fats.",
      "Take 30-40g whey protein or essential aminos within 60 minutes after workout."
    ],
    "recoveryProtocol": [
      "Ensure 7.5 - 9.0 hours of sound sleep for neurological restoration and muscular recovery.",
      "Perform 5-10 minutes of active stretching, mobility work, and foam rolling post-session.",
      "Hydrate with at least 3-4 liters of water and key electrolytes throughout the day."
    ]
  },
  {
    "id": "plan_advanced_ppl",
    "title": "6-Day Push / Pull / Legs (PPL) Anabolic Hypertrophy",
    "description": "High-volume bodybuilding split designed for advanced trainees looking to maximize lean muscle mass, symmetry, and metabolic pump with high exercise variety.",
    "tier": "Advanced",
    "goal": "Muscle Building",
    "durationWeeks": 12,
    "daysPerWeek": 6,
    "totalWorkouts": 72,
    "estimatedMinutesPerSession": 70,
    "featuredImage": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80",
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Push Day A (Chest, Front/Side Delts, Triceps)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_overhead_barbell_press",
          "ex_weighted_dips",
          "ex_dumbbell_lateral_raise",
          "ex_skull_crushers"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Pull Day A (Deadlift, Lat Width & Biceps)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_pull_ups",
          "ex_seated_cable_row",
          "ex_face_pulls",
          "ex_barbell_bicep_curl"
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Legs Day A (Quad Dominant, Glutes & Abs)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_bulgarian_split_squat",
          "ex_barbell_hip_thrust",
          "ex_standing_calf_raise",
          "ex_hanging_leg_raise"
        ]
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Push Day B (Incline Upper Chest & Shoulder Sculpt)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_incline_dumbbell_press",
          "ex_cable_crossover_fly",
          "ex_arnold_press",
          "ex_dumbbell_lateral_raise",
          "ex_tricep_cable_pushdown"
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Pull Day B (Back Thickness, Rear Delts & Arms)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bent_over_row",
          "ex_pull_ups",
          "ex_face_pulls",
          "ex_incline_hammer_curl",
          "ex_farmers_walk"
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Legs Day B (Posterior Chain, Hamstrings & Core)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift_rdl",
          "ex_barbell_hip_thrust",
          "ex_bulgarian_split_squat",
          "ex_standing_calf_raise",
          "ex_ab_wheel_rollout"
        ]
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Full Rest & Deep Tissue Recovery",
        "isRestDay": true,
        "exerciseIds": []
      }
    ],
    "name": "6-Day Push / Pull / Legs (PPL) Anabolic Hypertrophy",
    "level": "Advanced",
    "fitnessLevel": "Advanced",
    "splitType": "6 Days / Week (Muscle Building)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Push Day A (Chest, Front/Side Delts, Triceps)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_overhead_barbell_press",
          "ex_weighted_dips",
          "ex_dumbbell_lateral_raise",
          "ex_skull_crushers"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Flat Bench Press",
            "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_overhead_barbell_press",
            "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
            "targetMuscle": "Anterior & Medial Deltoids",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_weighted_dips",
            "exerciseName": "Parallel Bar Chest Dips (Weighted)",
            "targetMuscle": "Lower Chest & Costal Pectorals",
            "sets": 3,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_dumbbell_lateral_raise",
            "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
            "targetMuscle": "Lateral Deltoids (Shoulder Width)",
            "sets": 4,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_skull_crushers",
            "exerciseName": "Lying EZ-Bar Skull Crushers (Triceps Extension)",
            "targetMuscle": "Triceps Brachii (Long Head)",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Pull Day A (Deadlift, Lat Width & Biceps)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_pull_ups",
          "ex_seated_cable_row",
          "ex_face_pulls",
          "ex_barbell_bicep_curl"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_deadlift",
            "exerciseName": "Conventional Barbell Deadlift",
            "targetMuscle": "Erector Spinae & Posterior Chain",
            "sets": 4,
            "reps": "5",
            "restSec": 180
          },
          {
            "exerciseId": "ex_pull_ups",
            "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
            "targetMuscle": "Latissimus Dorsi (Lats Width)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_seated_cable_row",
            "exerciseName": "Seated Cable Row (Close Grip V-Bar)",
            "targetMuscle": "Mid-Back & Lower Lats Thickness",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          },
          {
            "exerciseId": "ex_face_pulls",
            "exerciseName": "Cable Face Pulls with External Rotation",
            "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
            "sets": 3,
            "reps": "15-20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_barbell_bicep_curl",
            "exerciseName": "Standing Barbell / EZ-Bar Bicep Curl",
            "targetMuscle": "Biceps Brachii (Short & Long Heads)",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Legs Day A (Quad Dominant, Glutes & Abs)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_bulgarian_split_squat",
          "ex_barbell_hip_thrust",
          "ex_standing_calf_raise",
          "ex_hanging_leg_raise"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
            "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 150
          },
          {
            "exerciseId": "ex_bulgarian_split_squat",
            "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
            "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
            "sets": 3,
            "reps": "10-12 / leg",
            "restSec": 90
          },
          {
            "exerciseId": "ex_barbell_hip_thrust",
            "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
            "targetMuscle": "Gluteus Maximus",
            "sets": 4,
            "reps": "10-12",
            "restSec": 90
          },
          {
            "exerciseId": "ex_standing_calf_raise",
            "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
            "targetMuscle": "Gastrocnemius & Soleus",
            "sets": 4,
            "reps": "15-20",
            "restSec": 45
          },
          {
            "exerciseId": "ex_hanging_leg_raise",
            "exerciseName": "Hanging Leg Raise (Captain / Bar)",
            "targetMuscle": "Lower Rectus Abdominis",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Push Day B (Incline Upper Chest & Shoulder Sculpt)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_incline_dumbbell_press",
          "ex_cable_crossover_fly",
          "ex_arnold_press",
          "ex_dumbbell_lateral_raise",
          "ex_tricep_cable_pushdown"
        ],
        "exercises": [
          {
            "exerciseId": "ex_incline_dumbbell_press",
            "exerciseName": "Incline Dumbbell Chest Press",
            "targetMuscle": "Upper Chest (Clavicular Head)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_cable_crossover_fly",
            "exerciseName": "Standing Cable Chest Fly / Crossover",
            "targetMuscle": "Pectoralis Major (Sternal & Inner Squeeze)",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_arnold_press",
            "exerciseName": "Seated Arnold Dumbbell Press",
            "targetMuscle": "All 3 Deltoid Heads (Anterior, Lateral, Posterior)",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          },
          {
            "exerciseId": "ex_dumbbell_lateral_raise",
            "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
            "targetMuscle": "Lateral Deltoids (Shoulder Width)",
            "sets": 4,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_tricep_cable_pushdown",
            "exerciseName": "Cable Triceps Rope Pushdown",
            "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Pull Day B (Back Thickness, Rear Delts & Arms)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bent_over_row",
          "ex_pull_ups",
          "ex_face_pulls",
          "ex_incline_hammer_curl",
          "ex_farmers_walk"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bent_over_row",
            "exerciseName": "Barbell Bent-Over Row (Pendlay / Overhand)",
            "targetMuscle": "Mid-Back (Rhomboids & Mid-Traps)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_pull_ups",
            "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
            "targetMuscle": "Latissimus Dorsi (Lats Width)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_face_pulls",
            "exerciseName": "Cable Face Pulls with External Rotation",
            "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
            "sets": 3,
            "reps": "15-20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_incline_hammer_curl",
            "exerciseName": "Incline Dumbbell Hammer Curl",
            "targetMuscle": "Brachialis & Long Head Bicep Peak",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_farmers_walk",
            "exerciseName": "Heavy Farmers Walk Carry",
            "targetMuscle": "Trapezius, Core & Grip Strength",
            "sets": 4,
            "reps": "40 meters",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Legs Day B (Posterior Chain, Hamstrings & Core)",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift_rdl",
          "ex_barbell_hip_thrust",
          "ex_bulgarian_split_squat",
          "ex_standing_calf_raise",
          "ex_ab_wheel_rollout"
        ],
        "exercises": [
          {
            "exerciseId": "ex_romanian_deadlift_rdl",
            "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
            "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_barbell_hip_thrust",
            "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
            "targetMuscle": "Gluteus Maximus",
            "sets": 4,
            "reps": "10-12",
            "restSec": 90
          },
          {
            "exerciseId": "ex_bulgarian_split_squat",
            "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
            "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
            "sets": 3,
            "reps": "10-12 / leg",
            "restSec": 90
          },
          {
            "exerciseId": "ex_standing_calf_raise",
            "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
            "targetMuscle": "Gastrocnemius & Soleus",
            "sets": 4,
            "reps": "15-20",
            "restSec": 45
          },
          {
            "exerciseId": "ex_ab_wheel_rollout",
            "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
            "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          }
        ]
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Full Rest & Deep Tissue Recovery",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Flat Bench Press",
        "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_overhead_barbell_press",
        "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
        "targetMuscle": "Anterior & Medial Deltoids",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_weighted_dips",
        "exerciseName": "Parallel Bar Chest Dips (Weighted)",
        "targetMuscle": "Lower Chest & Costal Pectorals",
        "sets": 3,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_dumbbell_lateral_raise",
        "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
        "targetMuscle": "Lateral Deltoids (Shoulder Width)",
        "sets": 4,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_skull_crushers",
        "exerciseName": "Lying EZ-Bar Skull Crushers (Triceps Extension)",
        "targetMuscle": "Triceps Brachii (Long Head)",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_barbell_deadlift",
        "exerciseName": "Conventional Barbell Deadlift",
        "targetMuscle": "Erector Spinae & Posterior Chain",
        "sets": 4,
        "reps": "5",
        "restSec": 180
      },
      {
        "exerciseId": "ex_pull_ups",
        "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
        "targetMuscle": "Latissimus Dorsi (Lats Width)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_seated_cable_row",
        "exerciseName": "Seated Cable Row (Close Grip V-Bar)",
        "targetMuscle": "Mid-Back & Lower Lats Thickness",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_face_pulls",
        "exerciseName": "Cable Face Pulls with External Rotation",
        "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
        "sets": 3,
        "reps": "15-20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_bicep_curl",
        "exerciseName": "Standing Barbell / EZ-Bar Bicep Curl",
        "targetMuscle": "Biceps Brachii (Short & Long Heads)",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
        "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 150
      },
      {
        "exerciseId": "ex_bulgarian_split_squat",
        "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
        "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
        "sets": 3,
        "reps": "10-12 / leg",
        "restSec": 90
      },
      {
        "exerciseId": "ex_barbell_hip_thrust",
        "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
        "targetMuscle": "Gluteus Maximus",
        "sets": 4,
        "reps": "10-12",
        "restSec": 90
      },
      {
        "exerciseId": "ex_standing_calf_raise",
        "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
        "targetMuscle": "Gastrocnemius & Soleus",
        "sets": 4,
        "reps": "15-20",
        "restSec": 45
      },
      {
        "exerciseId": "ex_hanging_leg_raise",
        "exerciseName": "Hanging Leg Raise (Captain / Bar)",
        "targetMuscle": "Lower Rectus Abdominis",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_incline_dumbbell_press",
        "exerciseName": "Incline Dumbbell Chest Press",
        "targetMuscle": "Upper Chest (Clavicular Head)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_cable_crossover_fly",
        "exerciseName": "Standing Cable Chest Fly / Crossover",
        "targetMuscle": "Pectoralis Major (Sternal & Inner Squeeze)",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_arnold_press",
        "exerciseName": "Seated Arnold Dumbbell Press",
        "targetMuscle": "All 3 Deltoid Heads (Anterior, Lateral, Posterior)",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_dumbbell_lateral_raise",
        "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
        "targetMuscle": "Lateral Deltoids (Shoulder Width)",
        "sets": 4,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_tricep_cable_pushdown",
        "exerciseName": "Cable Triceps Rope Pushdown",
        "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_bent_over_row",
        "exerciseName": "Barbell Bent-Over Row (Pendlay / Overhand)",
        "targetMuscle": "Mid-Back (Rhomboids & Mid-Traps)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_pull_ups",
        "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
        "targetMuscle": "Latissimus Dorsi (Lats Width)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_face_pulls",
        "exerciseName": "Cable Face Pulls with External Rotation",
        "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
        "sets": 3,
        "reps": "15-20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_incline_hammer_curl",
        "exerciseName": "Incline Dumbbell Hammer Curl",
        "targetMuscle": "Brachialis & Long Head Bicep Peak",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_farmers_walk",
        "exerciseName": "Heavy Farmers Walk Carry",
        "targetMuscle": "Trapezius, Core & Grip Strength",
        "sets": 4,
        "reps": "40 meters",
        "restSec": 60
      },
      {
        "exerciseId": "ex_romanian_deadlift_rdl",
        "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
        "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_barbell_hip_thrust",
        "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
        "targetMuscle": "Gluteus Maximus",
        "sets": 4,
        "reps": "10-12",
        "restSec": 90
      },
      {
        "exerciseId": "ex_bulgarian_split_squat",
        "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
        "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
        "sets": 3,
        "reps": "10-12 / leg",
        "restSec": 90
      },
      {
        "exerciseId": "ex_standing_calf_raise",
        "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
        "targetMuscle": "Gastrocnemius & Soleus",
        "sets": 4,
        "reps": "15-20",
        "restSec": 45
      },
      {
        "exerciseId": "ex_ab_wheel_rollout",
        "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
        "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      }
    ],
    "nutritionTips": [
      "Target 1.8g - 2.2g protein per kilogram of body mass to maximize muscle protein synthesis.",
      "Maintain caloric balance according to your athletic goal with complex carbs and healthy fats.",
      "Take 30-40g whey protein or essential aminos within 60 minutes after workout."
    ],
    "recoveryProtocol": [
      "Ensure 7.5 - 9.0 hours of sound sleep for neurological restoration and muscular recovery.",
      "Perform 5-10 minutes of active stretching, mobility work, and foam rolling post-session.",
      "Hydrate with at least 3-4 liters of water and key electrolytes throughout the day."
    ]
  },
  {
    "id": "plan_pro_powerbuilding",
    "title": "5-Day Elite Powerbuilding & Absolute Strength",
    "description": "An uncompromising program combining heavy 1RM powerlifting strength progression on the big three lifts (Squat, Bench, Deadlift) with targeted hypertrophy accessories for elite athletes.",
    "tier": "Professional",
    "goal": "Strength",
    "durationWeeks": 16,
    "daysPerWeek": 5,
    "totalWorkouts": 80,
    "estimatedMinutesPerSession": 80,
    "featuredImage": "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=800&auto=format&fit=crop&q=80",
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Heavy Squat Primary & Quad Hypertrophy",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_bulgarian_split_squat",
          "ex_standing_calf_raise",
          "ex_ab_wheel_rollout"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Heavy Bench Press Primary & Tricep Overload",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_incline_dumbbell_press",
          "ex_weighted_dips",
          "ex_skull_crushers"
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Midweek Dynamic Rest & Contrast Bath",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Heavy Deadlift Primary & Lat Power",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_barbell_bent_over_row",
          "ex_pull_ups",
          "ex_farmers_walk"
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Overhead Press Primary & Upper Body Volume",
        "isRestDay": false,
        "exerciseIds": [
          "ex_overhead_barbell_press",
          "ex_dumbbell_lateral_raise",
          "ex_face_pulls",
          "ex_incline_hammer_curl",
          "ex_tricep_cable_pushdown"
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Posterior Chain Hypertrophy & Heavy Carries",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift_rdl",
          "ex_barbell_hip_thrust",
          "ex_kettlebell_swing",
          "ex_hanging_leg_raise"
        ]
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Nervous System Recovery & Sleep Protocol",
        "isRestDay": true,
        "exerciseIds": []
      }
    ],
    "name": "5-Day Elite Powerbuilding & Absolute Strength",
    "level": "Professional",
    "fitnessLevel": "Professional",
    "splitType": "5 Days / Week (Strength)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Heavy Squat Primary & Quad Hypertrophy",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_bulgarian_split_squat",
          "ex_standing_calf_raise",
          "ex_ab_wheel_rollout"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
            "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 150
          },
          {
            "exerciseId": "ex_bulgarian_split_squat",
            "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
            "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
            "sets": 3,
            "reps": "10-12 / leg",
            "restSec": 90
          },
          {
            "exerciseId": "ex_standing_calf_raise",
            "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
            "targetMuscle": "Gastrocnemius & Soleus",
            "sets": 4,
            "reps": "15-20",
            "restSec": 45
          },
          {
            "exerciseId": "ex_ab_wheel_rollout",
            "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
            "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Heavy Bench Press Primary & Tricep Overload",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_incline_dumbbell_press",
          "ex_weighted_dips",
          "ex_skull_crushers"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Flat Bench Press",
            "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_incline_dumbbell_press",
            "exerciseName": "Incline Dumbbell Chest Press",
            "targetMuscle": "Upper Chest (Clavicular Head)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_weighted_dips",
            "exerciseName": "Parallel Bar Chest Dips (Weighted)",
            "targetMuscle": "Lower Chest & Costal Pectorals",
            "sets": 3,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_skull_crushers",
            "exerciseName": "Lying EZ-Bar Skull Crushers (Triceps Extension)",
            "targetMuscle": "Triceps Brachii (Long Head)",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          }
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Midweek Dynamic Rest & Contrast Bath",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Heavy Deadlift Primary & Lat Power",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_barbell_bent_over_row",
          "ex_pull_ups",
          "ex_farmers_walk"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_deadlift",
            "exerciseName": "Conventional Barbell Deadlift",
            "targetMuscle": "Erector Spinae & Posterior Chain",
            "sets": 4,
            "reps": "5",
            "restSec": 180
          },
          {
            "exerciseId": "ex_barbell_bent_over_row",
            "exerciseName": "Barbell Bent-Over Row (Pendlay / Overhand)",
            "targetMuscle": "Mid-Back (Rhomboids & Mid-Traps)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_pull_ups",
            "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
            "targetMuscle": "Latissimus Dorsi (Lats Width)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_farmers_walk",
            "exerciseName": "Heavy Farmers Walk Carry",
            "targetMuscle": "Trapezius, Core & Grip Strength",
            "sets": 4,
            "reps": "40 meters",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Overhead Press Primary & Upper Body Volume",
        "isRestDay": false,
        "exerciseIds": [
          "ex_overhead_barbell_press",
          "ex_dumbbell_lateral_raise",
          "ex_face_pulls",
          "ex_incline_hammer_curl",
          "ex_tricep_cable_pushdown"
        ],
        "exercises": [
          {
            "exerciseId": "ex_overhead_barbell_press",
            "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
            "targetMuscle": "Anterior & Medial Deltoids",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_dumbbell_lateral_raise",
            "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
            "targetMuscle": "Lateral Deltoids (Shoulder Width)",
            "sets": 4,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_face_pulls",
            "exerciseName": "Cable Face Pulls with External Rotation",
            "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
            "sets": 3,
            "reps": "15-20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_incline_hammer_curl",
            "exerciseName": "Incline Dumbbell Hammer Curl",
            "targetMuscle": "Brachialis & Long Head Bicep Peak",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_tricep_cable_pushdown",
            "exerciseName": "Cable Triceps Rope Pushdown",
            "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Posterior Chain Hypertrophy & Heavy Carries",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift_rdl",
          "ex_barbell_hip_thrust",
          "ex_kettlebell_swing",
          "ex_hanging_leg_raise"
        ],
        "exercises": [
          {
            "exerciseId": "ex_romanian_deadlift_rdl",
            "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
            "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_barbell_hip_thrust",
            "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
            "targetMuscle": "Gluteus Maximus",
            "sets": 4,
            "reps": "10-12",
            "restSec": 90
          },
          {
            "exerciseId": "ex_kettlebell_swing",
            "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
            "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
            "sets": 4,
            "reps": "20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_hanging_leg_raise",
            "exerciseName": "Hanging Leg Raise (Captain / Bar)",
            "targetMuscle": "Lower Rectus Abdominis",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Nervous System Recovery & Sleep Protocol",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
        "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 150
      },
      {
        "exerciseId": "ex_bulgarian_split_squat",
        "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
        "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
        "sets": 3,
        "reps": "10-12 / leg",
        "restSec": 90
      },
      {
        "exerciseId": "ex_standing_calf_raise",
        "exerciseName": "Standing Calf Raise (Calf Machine or Barbell)",
        "targetMuscle": "Gastrocnemius & Soleus",
        "sets": 4,
        "reps": "15-20",
        "restSec": 45
      },
      {
        "exerciseId": "ex_ab_wheel_rollout",
        "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
        "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Flat Bench Press",
        "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_incline_dumbbell_press",
        "exerciseName": "Incline Dumbbell Chest Press",
        "targetMuscle": "Upper Chest (Clavicular Head)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_weighted_dips",
        "exerciseName": "Parallel Bar Chest Dips (Weighted)",
        "targetMuscle": "Lower Chest & Costal Pectorals",
        "sets": 3,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_skull_crushers",
        "exerciseName": "Lying EZ-Bar Skull Crushers (Triceps Extension)",
        "targetMuscle": "Triceps Brachii (Long Head)",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_barbell_deadlift",
        "exerciseName": "Conventional Barbell Deadlift",
        "targetMuscle": "Erector Spinae & Posterior Chain",
        "sets": 4,
        "reps": "5",
        "restSec": 180
      },
      {
        "exerciseId": "ex_barbell_bent_over_row",
        "exerciseName": "Barbell Bent-Over Row (Pendlay / Overhand)",
        "targetMuscle": "Mid-Back (Rhomboids & Mid-Traps)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_pull_ups",
        "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
        "targetMuscle": "Latissimus Dorsi (Lats Width)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_farmers_walk",
        "exerciseName": "Heavy Farmers Walk Carry",
        "targetMuscle": "Trapezius, Core & Grip Strength",
        "sets": 4,
        "reps": "40 meters",
        "restSec": 60
      },
      {
        "exerciseId": "ex_overhead_barbell_press",
        "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
        "targetMuscle": "Anterior & Medial Deltoids",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_dumbbell_lateral_raise",
        "exerciseName": "Dumbbell Lateral Raise (Side Deltoid Focus)",
        "targetMuscle": "Lateral Deltoids (Shoulder Width)",
        "sets": 4,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_face_pulls",
        "exerciseName": "Cable Face Pulls with External Rotation",
        "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
        "sets": 3,
        "reps": "15-20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_incline_hammer_curl",
        "exerciseName": "Incline Dumbbell Hammer Curl",
        "targetMuscle": "Brachialis & Long Head Bicep Peak",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_tricep_cable_pushdown",
        "exerciseName": "Cable Triceps Rope Pushdown",
        "targetMuscle": "Triceps Brachii (Lateral & Medial Heads)",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_romanian_deadlift_rdl",
        "exerciseName": "Romanian Deadlift (Barbell / Dumbbell RDL)",
        "targetMuscle": "Hamstrings (Semitendinosus, Biceps Femoris)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_barbell_hip_thrust",
        "exerciseName": "Barbell Hip Thrust (Glute Hypertrophy)",
        "targetMuscle": "Gluteus Maximus",
        "sets": 4,
        "reps": "10-12",
        "restSec": 90
      },
      {
        "exerciseId": "ex_kettlebell_swing",
        "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
        "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
        "sets": 4,
        "reps": "20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_hanging_leg_raise",
        "exerciseName": "Hanging Leg Raise (Captain / Bar)",
        "targetMuscle": "Lower Rectus Abdominis",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      }
    ],
    "nutritionTips": [
      "Target 1.8g - 2.2g protein per kilogram of body mass to maximize muscle protein synthesis.",
      "Maintain caloric balance according to your athletic goal with complex carbs and healthy fats.",
      "Take 30-40g whey protein or essential aminos within 60 minutes after workout."
    ],
    "recoveryProtocol": [
      "Ensure 7.5 - 9.0 hours of sound sleep for neurological restoration and muscular recovery.",
      "Perform 5-10 minutes of active stretching, mobility work, and foam rolling post-session.",
      "Hydrate with at least 3-4 liters of water and key electrolytes throughout the day."
    ]
  },
  {
    "id": "plan_advanced_fat_loss_shred",
    "title": "4-Day Metabolic Shred & Athletic Conditioning",
    "description": "A high-octane conditioning and functional hypertrophy regimen utilizing explosive kettlebell work, sprint intervals, and barbell complexes to preserve muscle while maximizing calorie expenditure.",
    "tier": "Advanced",
    "goal": "Fat Loss",
    "durationWeeks": 8,
    "daysPerWeek": 4,
    "totalWorkouts": 32,
    "estimatedMinutesPerSession": 50,
    "featuredImage": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Metabolic Push & Anaerobic Sprints",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_overhead_barbell_press",
          "ex_weighted_dips",
          "ex_assault_bike_sprint"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Posterior Chain Explosive Power & Pull",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_pull_ups",
          "ex_kettlebell_swing",
          "ex_farmers_walk"
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Active Recovery & Stretching",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "High-Rep Leg Density & Core Fire",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_bulgarian_split_squat",
          "ex_hanging_leg_raise",
          "ex_ab_wheel_rollout"
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Full-Body Conditioning Gauntlet",
        "isRestDay": false,
        "exerciseIds": [
          "ex_kettlebell_swing",
          "ex_cable_crossover_fly",
          "ex_face_pulls",
          "ex_assault_bike_sprint"
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Outdoor Trail Walk or Hike",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Full Body Rest",
        "isRestDay": true,
        "exerciseIds": []
      }
    ],
    "name": "4-Day Metabolic Shred & Athletic Conditioning",
    "level": "Advanced",
    "fitnessLevel": "Advanced",
    "splitType": "4 Days / Week (Fat Loss)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday",
        "focus": "Metabolic Push & Anaerobic Sprints",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_overhead_barbell_press",
          "ex_weighted_dips",
          "ex_assault_bike_sprint"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Flat Bench Press",
            "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_overhead_barbell_press",
            "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
            "targetMuscle": "Anterior & Medial Deltoids",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_weighted_dips",
            "exerciseName": "Parallel Bar Chest Dips (Weighted)",
            "targetMuscle": "Lower Chest & Costal Pectorals",
            "sets": 3,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_assault_bike_sprint",
            "exerciseName": "Assault Air Bike High-Intensity Sprints",
            "targetMuscle": "Cardiovascular & Full-Body Anaerobic Power",
            "sets": 8,
            "reps": "20s Sprint / 40s Rest",
            "restSec": 40
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Posterior Chain Explosive Power & Pull",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_pull_ups",
          "ex_kettlebell_swing",
          "ex_farmers_walk"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_deadlift",
            "exerciseName": "Conventional Barbell Deadlift",
            "targetMuscle": "Erector Spinae & Posterior Chain",
            "sets": 4,
            "reps": "5",
            "restSec": 180
          },
          {
            "exerciseId": "ex_pull_ups",
            "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
            "targetMuscle": "Latissimus Dorsi (Lats Width)",
            "sets": 4,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_kettlebell_swing",
            "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
            "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
            "sets": 4,
            "reps": "20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_farmers_walk",
            "exerciseName": "Heavy Farmers Walk Carry",
            "targetMuscle": "Trapezius, Core & Grip Strength",
            "sets": 4,
            "reps": "40 meters",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday",
        "focus": "Active Recovery & Stretching",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "High-Rep Leg Density & Core Fire",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_bulgarian_split_squat",
          "ex_hanging_leg_raise",
          "ex_ab_wheel_rollout"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
            "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
            "sets": 4,
            "reps": "6-8",
            "restSec": 150
          },
          {
            "exerciseId": "ex_bulgarian_split_squat",
            "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
            "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
            "sets": 3,
            "reps": "10-12 / leg",
            "restSec": 90
          },
          {
            "exerciseId": "ex_hanging_leg_raise",
            "exerciseName": "Hanging Leg Raise (Captain / Bar)",
            "targetMuscle": "Lower Rectus Abdominis",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_ab_wheel_rollout",
            "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
            "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          }
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Friday",
        "focus": "Full-Body Conditioning Gauntlet",
        "isRestDay": false,
        "exerciseIds": [
          "ex_kettlebell_swing",
          "ex_cable_crossover_fly",
          "ex_face_pulls",
          "ex_assault_bike_sprint"
        ],
        "exercises": [
          {
            "exerciseId": "ex_kettlebell_swing",
            "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
            "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
            "sets": 4,
            "reps": "20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_cable_crossover_fly",
            "exerciseName": "Standing Cable Chest Fly / Crossover",
            "targetMuscle": "Pectoralis Major (Sternal & Inner Squeeze)",
            "sets": 3,
            "reps": "12-15",
            "restSec": 60
          },
          {
            "exerciseId": "ex_face_pulls",
            "exerciseName": "Cable Face Pulls with External Rotation",
            "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
            "sets": 3,
            "reps": "15-20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_assault_bike_sprint",
            "exerciseName": "Assault Air Bike High-Intensity Sprints",
            "targetMuscle": "Cardiovascular & Full-Body Anaerobic Power",
            "sets": 8,
            "reps": "20s Sprint / 40s Rest",
            "restSec": 40
          }
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Outdoor Trail Walk or Hike",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Full Body Rest",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Flat Bench Press",
        "targetMuscle": "Pectoralis Major (Mid/Lower Sternocostal)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_overhead_barbell_press",
        "exerciseName": "Standing Overhead Barbell Military Press (OHP)",
        "targetMuscle": "Anterior & Medial Deltoids",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_weighted_dips",
        "exerciseName": "Parallel Bar Chest Dips (Weighted)",
        "targetMuscle": "Lower Chest & Costal Pectorals",
        "sets": 3,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_assault_bike_sprint",
        "exerciseName": "Assault Air Bike High-Intensity Sprints",
        "targetMuscle": "Cardiovascular & Full-Body Anaerobic Power",
        "sets": 8,
        "reps": "20s Sprint / 40s Rest",
        "restSec": 40
      },
      {
        "exerciseId": "ex_barbell_deadlift",
        "exerciseName": "Conventional Barbell Deadlift",
        "targetMuscle": "Erector Spinae & Posterior Chain",
        "sets": 4,
        "reps": "5",
        "restSec": 180
      },
      {
        "exerciseId": "ex_pull_ups",
        "exerciseName": "Wide-Grip Bodyweight Pull-Ups",
        "targetMuscle": "Latissimus Dorsi (Lats Width)",
        "sets": 4,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_kettlebell_swing",
        "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
        "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
        "sets": 4,
        "reps": "20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_farmers_walk",
        "exerciseName": "Heavy Farmers Walk Carry",
        "targetMuscle": "Trapezius, Core & Grip Strength",
        "sets": 4,
        "reps": "40 meters",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat (High Bar / Low Bar)",
        "targetMuscle": "Quadriceps (Vastus Medialis, Lateralis, Intermedius)",
        "sets": 4,
        "reps": "6-8",
        "restSec": 150
      },
      {
        "exerciseId": "ex_bulgarian_split_squat",
        "exerciseName": "Bulgarian Split Squat (Rear Foot Elevated)",
        "targetMuscle": "Quadriceps & Gluteus Medius / Maximus",
        "sets": 3,
        "reps": "10-12 / leg",
        "restSec": 90
      },
      {
        "exerciseId": "ex_hanging_leg_raise",
        "exerciseName": "Hanging Leg Raise (Captain / Bar)",
        "targetMuscle": "Lower Rectus Abdominis",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_ab_wheel_rollout",
        "exerciseName": "Ab Wheel Rollout (Kneeling to Standing)",
        "targetMuscle": "Entire Rectus Abdominis & Transverse Abdominis",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_kettlebell_swing",
        "exerciseName": "Russian Kettlebell Swing (Hip Hinge Power)",
        "targetMuscle": "Glutes & Hamstrings (Posterior Chain)",
        "sets": 4,
        "reps": "20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_cable_crossover_fly",
        "exerciseName": "Standing Cable Chest Fly / Crossover",
        "targetMuscle": "Pectoralis Major (Sternal & Inner Squeeze)",
        "sets": 3,
        "reps": "12-15",
        "restSec": 60
      },
      {
        "exerciseId": "ex_face_pulls",
        "exerciseName": "Cable Face Pulls with External Rotation",
        "targetMuscle": "Rear Deltoids & Rotator Cuff (Infraspinatus)",
        "sets": 3,
        "reps": "15-20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_assault_bike_sprint",
        "exerciseName": "Assault Air Bike High-Intensity Sprints",
        "targetMuscle": "Cardiovascular & Full-Body Anaerobic Power",
        "sets": 8,
        "reps": "20s Sprint / 40s Rest",
        "restSec": 40
      }
    ],
    "nutritionTips": [
      "Target 1.8g - 2.2g protein per kilogram of body mass to maximize muscle protein synthesis.",
      "Maintain caloric balance according to your athletic goal with complex carbs and healthy fats.",
      "Take 30-40g whey protein or essential aminos within 60 minutes after workout."
    ],
    "recoveryProtocol": [
      "Ensure 7.5 - 9.0 hours of sound sleep for neurological restoration and muscular recovery.",
      "Perform 5-10 minutes of active stretching, mobility work, and foam rolling post-session.",
      "Hydrate with at least 3-4 liters of water and key electrolytes throughout the day."
    ]
  },
  {
    "id": "plan_beginner_fullbody",
    "level": "Beginner",
    "name": "Foundation Full-Body 3-Day Split",
    "description": "Designed for beginners to master compound movement patterns, build initial muscle endurance, and establish consistent training habits.",
    "splitType": "3 Days / Week (Full Body alternating A / B)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday - Workout A",
        "focus": "Chest, Quads, Back Foundation",
        "isRestDay": false,
        "exerciseIds": [
          "ex_incline_dumbbell_press",
          "ex_lat_pulldown",
          "ex_barbell_back_squat",
          "ex_hanging_leg_raise"
        ],
        "exercises": [
          {
            "exerciseId": "ex_incline_dumbbell_press",
            "exerciseName": "Incline Dumbbell Chest Press",
            "targetMuscle": "Chest",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_lat_pulldown",
            "exerciseName": "Wide Grip Lat Pulldown",
            "targetMuscle": "Back",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat (Light Form Focus)",
            "targetMuscle": "Legs",
            "sets": 3,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_hanging_leg_raise",
            "exerciseName": "Hanging Knee Raise",
            "targetMuscle": "Abs",
            "sets": 3,
            "reps": "12",
            "restSec": 45
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Active Recovery & Walking (8,000 steps)",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday - Workout B",
        "focus": "Hamstrings, Shoulders, Arms",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift",
          "ex_overhead_shoulder_press",
          "ex_dumbbell_bicep_curl",
          "ex_cable_tricep_pushdown"
        ],
        "exercises": [
          {
            "exerciseId": "ex_romanian_deadlift",
            "exerciseName": "Dumbbell Romanian Deadlift (RDL)",
            "targetMuscle": "Glutes/Hamstrings",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_overhead_shoulder_press",
            "exerciseName": "Standing Dumbbell/Barbell OHP",
            "targetMuscle": "Shoulders",
            "sets": 3,
            "reps": "8-10",
            "restSec": 75
          },
          {
            "exerciseId": "ex_dumbbell_bicep_curl",
            "exerciseName": "Incline Dumbbell Bicep Curl",
            "targetMuscle": "Biceps",
            "sets": 3,
            "reps": "12",
            "restSec": 45
          },
          {
            "exerciseId": "ex_cable_tricep_pushdown",
            "exerciseName": "Rope Cable Tricep Pushdown",
            "targetMuscle": "Triceps",
            "sets": 3,
            "reps": "12-15",
            "restSec": 45
          }
        ]
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Rest & Mobility Stretch",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 5,
        "dayName": "Friday - Workout C",
        "focus": "Compound Strength & Conditioning",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_lat_pulldown",
          "ex_barbell_back_squat",
          "ex_full_body_burpees"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Flat Bench Press",
            "targetMuscle": "Chest",
            "sets": 3,
            "reps": "8-10",
            "restSec": 90
          },
          {
            "exerciseId": "ex_lat_pulldown",
            "exerciseName": "Cable Lat Pulldown",
            "targetMuscle": "Back",
            "sets": 3,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Goblet / Back Squat",
            "targetMuscle": "Legs",
            "sets": 3,
            "reps": "10",
            "restSec": 75
          },
          {
            "exerciseId": "ex_full_body_burpees",
            "exerciseName": "Bodyweight Burpees",
            "targetMuscle": "Full Body",
            "sets": 3,
            "reps": "10",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Rest Day",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Weekly Prep & Meal Planning",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      }
    ],
    "nutritionTips": [
      "Prioritize 1.6g to 1.8g of protein per kg of bodyweight to support new tissue adaptation.",
      "Drink 3 liters of fresh water daily to improve recovery and prevent muscle cramps.",
      "Eat whole, minimally processed meals 80% of the time."
    ],
    "recoveryProtocol": [
      "Aim for 7.5 to 8.5 hours of uninterrupted sleep every single night.",
      "Take 5-10 minutes of gentle post-workout static stretching."
    ],
    "title": "Foundation Full-Body 3-Day Split",
    "fitnessLevel": "Beginner",
    "tier": "Beginner",
    "daysPerWeek": 3,
    "estimatedMinutesPerSession": 50,
    "estimatedDurationMin": 50,
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Monday - Workout A",
        "focus": "Chest, Quads, Back Foundation",
        "isRestDay": false,
        "exerciseIds": [
          "ex_incline_dumbbell_press",
          "ex_lat_pulldown",
          "ex_barbell_back_squat",
          "ex_hanging_leg_raise"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Tuesday",
        "focus": "Active Recovery & Walking (8,000 steps)",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 3,
        "dayName": "Wednesday - Workout B",
        "focus": "Hamstrings, Shoulders, Arms",
        "isRestDay": false,
        "exerciseIds": [
          "ex_romanian_deadlift",
          "ex_overhead_shoulder_press",
          "ex_dumbbell_bicep_curl",
          "ex_cable_tricep_pushdown"
        ]
      },
      {
        "dayNumber": 4,
        "dayName": "Thursday",
        "focus": "Rest & Mobility Stretch",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 5,
        "dayName": "Friday - Workout C",
        "focus": "Compound Strength & Conditioning",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_lat_pulldown",
          "ex_barbell_back_squat",
          "ex_full_body_burpees"
        ]
      },
      {
        "dayNumber": 6,
        "dayName": "Saturday",
        "focus": "Rest Day",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 7,
        "dayName": "Sunday",
        "focus": "Weekly Prep & Meal Planning",
        "isRestDay": true,
        "exerciseIds": []
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_incline_dumbbell_press",
        "exerciseName": "Incline Dumbbell Chest Press",
        "targetMuscle": "Chest",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_lat_pulldown",
        "exerciseName": "Wide Grip Lat Pulldown",
        "targetMuscle": "Back",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat (Light Form Focus)",
        "targetMuscle": "Legs",
        "sets": 3,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_hanging_leg_raise",
        "exerciseName": "Hanging Knee Raise",
        "targetMuscle": "Abs",
        "sets": 3,
        "reps": "12",
        "restSec": 45
      },
      {
        "exerciseId": "ex_romanian_deadlift",
        "exerciseName": "Dumbbell Romanian Deadlift (RDL)",
        "targetMuscle": "Glutes/Hamstrings",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_overhead_shoulder_press",
        "exerciseName": "Standing Dumbbell/Barbell OHP",
        "targetMuscle": "Shoulders",
        "sets": 3,
        "reps": "8-10",
        "restSec": 75
      },
      {
        "exerciseId": "ex_dumbbell_bicep_curl",
        "exerciseName": "Incline Dumbbell Bicep Curl",
        "targetMuscle": "Biceps",
        "sets": 3,
        "reps": "12",
        "restSec": 45
      },
      {
        "exerciseId": "ex_cable_tricep_pushdown",
        "exerciseName": "Rope Cable Tricep Pushdown",
        "targetMuscle": "Triceps",
        "sets": 3,
        "reps": "12-15",
        "restSec": 45
      },
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Flat Bench Press",
        "targetMuscle": "Chest",
        "sets": 3,
        "reps": "8-10",
        "restSec": 90
      },
      {
        "exerciseId": "ex_lat_pulldown",
        "exerciseName": "Cable Lat Pulldown",
        "targetMuscle": "Back",
        "sets": 3,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Goblet / Back Squat",
        "targetMuscle": "Legs",
        "sets": 3,
        "reps": "10",
        "restSec": 75
      },
      {
        "exerciseId": "ex_full_body_burpees",
        "exerciseName": "Bodyweight Burpees",
        "targetMuscle": "Full Body",
        "sets": 3,
        "reps": "10",
        "restSec": 60
      }
    ]
  },
  {
    "id": "plan_intermediate_ppl",
    "level": "Intermediate",
    "name": "Push / Pull / Legs Hypertrophy 4-Day Split",
    "description": "Progressive overload system with compound lifts paired with isolation hypertrophy work for maximum muscular development.",
    "splitType": "4 to 5 Days / Week (Push, Pull, Legs, Upper, Rest)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Day 1 - Push Hypertrophy",
        "focus": "Chest, Shoulders & Triceps",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_incline_dumbbell_press",
          "ex_overhead_shoulder_press",
          "ex_cable_tricep_pushdown"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Flat Bench Press",
            "targetMuscle": "Chest",
            "sets": 4,
            "reps": "6-8",
            "restSec": 90
          },
          {
            "exerciseId": "ex_incline_dumbbell_press",
            "exerciseName": "Incline Dumbbell Press",
            "targetMuscle": "Chest",
            "sets": 3,
            "reps": "10-12",
            "restSec": 75
          },
          {
            "exerciseId": "ex_overhead_shoulder_press",
            "exerciseName": "Overhead Shoulder Press",
            "targetMuscle": "Shoulders",
            "sets": 4,
            "reps": "8-10",
            "restSec": 75
          },
          {
            "exerciseId": "ex_cable_tricep_pushdown",
            "exerciseName": "Cable Tricep Pushdown",
            "targetMuscle": "Triceps",
            "sets": 4,
            "reps": "12-15",
            "restSec": 45
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Day 2 - Pull Hypertrophy",
        "focus": "Back, Rear Delts & Biceps",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_lat_pulldown",
          "ex_dumbbell_bicep_curl"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_deadlift",
            "exerciseName": "Conventional Barbell Deadlift",
            "targetMuscle": "Back",
            "sets": 4,
            "reps": "5",
            "restSec": 120
          },
          {
            "exerciseId": "ex_lat_pulldown",
            "exerciseName": "Wide Grip Lat Pulldown",
            "targetMuscle": "Back",
            "sets": 4,
            "reps": "10-12",
            "restSec": 60
          },
          {
            "exerciseId": "ex_dumbbell_bicep_curl",
            "exerciseName": "Incline Dumbbell Curl",
            "targetMuscle": "Biceps",
            "sets": 4,
            "reps": "10-12",
            "restSec": 60
          }
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Day 3",
        "focus": "Active Recovery",
        "isRestDay": true,
        "exerciseIds": [],
        "exercises": []
      },
      {
        "dayNumber": 4,
        "dayName": "Day 4 - Legs & Glutes Power",
        "focus": "Quads, Hamstrings & Core",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_romanian_deadlift",
          "ex_hanging_leg_raise"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat",
            "targetMuscle": "Legs",
            "sets": 4,
            "reps": "6-8",
            "restSec": 120
          },
          {
            "exerciseId": "ex_romanian_deadlift",
            "exerciseName": "Dumbbell Romanian Deadlift",
            "targetMuscle": "Hamstrings",
            "sets": 4,
            "reps": "10-12",
            "restSec": 90
          },
          {
            "exerciseId": "ex_hanging_leg_raise",
            "exerciseName": "Hanging Leg Raise",
            "targetMuscle": "Abs",
            "sets": 3,
            "reps": "15",
            "restSec": 45
          }
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Day 5 - Full Body & Conditioning",
        "focus": "Full Body High Intensity",
        "isRestDay": false,
        "exerciseIds": [
          "ex_hiit_kettlebell_swings",
          "ex_full_body_burpees"
        ],
        "exercises": [
          {
            "exerciseId": "ex_hiit_kettlebell_swings",
            "exerciseName": "Kettlebell Swings",
            "targetMuscle": "Posterior Chain",
            "sets": 4,
            "reps": "20",
            "restSec": 60
          },
          {
            "exerciseId": "ex_full_body_burpees",
            "exerciseName": "Chest-to-Floor Burpees",
            "targetMuscle": "Full Body",
            "sets": 4,
            "reps": "15",
            "restSec": 60
          }
        ]
      }
    ],
    "nutritionTips": [
      "Consume 2.0g protein/kg. Time 30-40g whey protein within 1 hour post-workout."
    ],
    "recoveryProtocol": [
      "Deload every 6th week by reducing volume by 40% to regenerate CNS and connective tissue."
    ],
    "title": "Push / Pull / Legs Hypertrophy 4-Day Split",
    "fitnessLevel": "Intermediate",
    "tier": "Intermediate",
    "daysPerWeek": 4,
    "estimatedMinutesPerSession": 50,
    "estimatedDurationMin": 50,
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Day 1 - Push Hypertrophy",
        "focus": "Chest, Shoulders & Triceps",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_incline_dumbbell_press",
          "ex_overhead_shoulder_press",
          "ex_cable_tricep_pushdown"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Day 2 - Pull Hypertrophy",
        "focus": "Back, Rear Delts & Biceps",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_deadlift",
          "ex_lat_pulldown",
          "ex_dumbbell_bicep_curl"
        ]
      },
      {
        "dayNumber": 3,
        "dayName": "Day 3",
        "focus": "Active Recovery",
        "isRestDay": true,
        "exerciseIds": []
      },
      {
        "dayNumber": 4,
        "dayName": "Day 4 - Legs & Glutes Power",
        "focus": "Quads, Hamstrings & Core",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_romanian_deadlift",
          "ex_hanging_leg_raise"
        ]
      },
      {
        "dayNumber": 5,
        "dayName": "Day 5 - Full Body & Conditioning",
        "focus": "Full Body High Intensity",
        "isRestDay": false,
        "exerciseIds": [
          "ex_hiit_kettlebell_swings",
          "ex_full_body_burpees"
        ]
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Flat Bench Press",
        "targetMuscle": "Chest",
        "sets": 4,
        "reps": "6-8",
        "restSec": 90
      },
      {
        "exerciseId": "ex_incline_dumbbell_press",
        "exerciseName": "Incline Dumbbell Press",
        "targetMuscle": "Chest",
        "sets": 3,
        "reps": "10-12",
        "restSec": 75
      },
      {
        "exerciseId": "ex_overhead_shoulder_press",
        "exerciseName": "Overhead Shoulder Press",
        "targetMuscle": "Shoulders",
        "sets": 4,
        "reps": "8-10",
        "restSec": 75
      },
      {
        "exerciseId": "ex_cable_tricep_pushdown",
        "exerciseName": "Cable Tricep Pushdown",
        "targetMuscle": "Triceps",
        "sets": 4,
        "reps": "12-15",
        "restSec": 45
      },
      {
        "exerciseId": "ex_barbell_deadlift",
        "exerciseName": "Conventional Barbell Deadlift",
        "targetMuscle": "Back",
        "sets": 4,
        "reps": "5",
        "restSec": 120
      },
      {
        "exerciseId": "ex_lat_pulldown",
        "exerciseName": "Wide Grip Lat Pulldown",
        "targetMuscle": "Back",
        "sets": 4,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_dumbbell_bicep_curl",
        "exerciseName": "Incline Dumbbell Curl",
        "targetMuscle": "Biceps",
        "sets": 4,
        "reps": "10-12",
        "restSec": 60
      },
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat",
        "targetMuscle": "Legs",
        "sets": 4,
        "reps": "6-8",
        "restSec": 120
      },
      {
        "exerciseId": "ex_romanian_deadlift",
        "exerciseName": "Dumbbell Romanian Deadlift",
        "targetMuscle": "Hamstrings",
        "sets": 4,
        "reps": "10-12",
        "restSec": 90
      },
      {
        "exerciseId": "ex_hanging_leg_raise",
        "exerciseName": "Hanging Leg Raise",
        "targetMuscle": "Abs",
        "sets": 3,
        "reps": "15",
        "restSec": 45
      },
      {
        "exerciseId": "ex_hiit_kettlebell_swings",
        "exerciseName": "Kettlebell Swings",
        "targetMuscle": "Posterior Chain",
        "sets": 4,
        "reps": "20",
        "restSec": 60
      },
      {
        "exerciseId": "ex_full_body_burpees",
        "exerciseName": "Chest-to-Floor Burpees",
        "targetMuscle": "Full Body",
        "sets": 4,
        "reps": "15",
        "restSec": 60
      }
    ]
  },
  {
    "id": "plan_advanced_hypertrophy",
    "level": "Advanced",
    "name": "Advanced Upper / Lower Strength-Hypertrophy Periodization",
    "description": "Periodized wave loading with high volume frequency, precise RPE tracking, and targeted weak-point accessories.",
    "splitType": "5 Days / Week",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Day 1 - Upper Heavy Strength",
        "focus": "Heavy Horizontal & Vertical Press/Pull",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_lat_pulldown",
          "ex_overhead_shoulder_press"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Bench Press",
            "targetMuscle": "Chest",
            "sets": 5,
            "reps": "5",
            "restSec": 120
          },
          {
            "exerciseId": "ex_lat_pulldown",
            "exerciseName": "Heavy Lat Pulldown",
            "targetMuscle": "Back",
            "sets": 4,
            "reps": "6-8",
            "restSec": 90
          },
          {
            "exerciseId": "ex_overhead_shoulder_press",
            "exerciseName": "Barbell OHP",
            "targetMuscle": "Shoulders",
            "sets": 4,
            "reps": "5-6",
            "restSec": 90
          }
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Day 2 - Lower Heavy Squat",
        "focus": "Squat & Posterior Chain Dominance",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_romanian_deadlift"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_back_squat",
            "exerciseName": "Barbell Back Squat",
            "targetMuscle": "Legs",
            "sets": 5,
            "reps": "5",
            "restSec": 150
          },
          {
            "exerciseId": "ex_romanian_deadlift",
            "exerciseName": "Barbell RDL",
            "targetMuscle": "Hamstrings",
            "sets": 4,
            "reps": "8",
            "restSec": 90
          }
        ]
      }
    ],
    "nutritionTips": [
      "Carb cycling based on training vs rest days to maximize glycogen storage."
    ],
    "recoveryProtocol": [
      "Cold/hot contrast therapy, daily HRV tracking, and massage gun mobility work."
    ],
    "title": "Advanced Upper / Lower Strength-Hypertrophy Periodization",
    "fitnessLevel": "Advanced",
    "tier": "Advanced",
    "daysPerWeek": 2,
    "estimatedMinutesPerSession": 50,
    "estimatedDurationMin": 50,
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Day 1 - Upper Heavy Strength",
        "focus": "Heavy Horizontal & Vertical Press/Pull",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_lat_pulldown",
          "ex_overhead_shoulder_press"
        ]
      },
      {
        "dayNumber": 2,
        "dayName": "Day 2 - Lower Heavy Squat",
        "focus": "Squat & Posterior Chain Dominance",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_back_squat",
          "ex_romanian_deadlift"
        ]
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Bench Press",
        "targetMuscle": "Chest",
        "sets": 5,
        "reps": "5",
        "restSec": 120
      },
      {
        "exerciseId": "ex_lat_pulldown",
        "exerciseName": "Heavy Lat Pulldown",
        "targetMuscle": "Back",
        "sets": 4,
        "reps": "6-8",
        "restSec": 90
      },
      {
        "exerciseId": "ex_overhead_shoulder_press",
        "exerciseName": "Barbell OHP",
        "targetMuscle": "Shoulders",
        "sets": 4,
        "reps": "5-6",
        "restSec": 90
      },
      {
        "exerciseId": "ex_barbell_back_squat",
        "exerciseName": "Barbell Back Squat",
        "targetMuscle": "Legs",
        "sets": 5,
        "reps": "5",
        "restSec": 150
      },
      {
        "exerciseId": "ex_romanian_deadlift",
        "exerciseName": "Barbell RDL",
        "targetMuscle": "Hamstrings",
        "sets": 4,
        "reps": "8",
        "restSec": 90
      }
    ]
  },
  {
    "id": "plan_professional_elite",
    "level": "Professional",
    "name": "Elite Athletic Performance & Body Recomposition",
    "description": "Championship athletic development combining maximal strength, reactive power, metabolic conditioning, and recovery tracking.",
    "splitType": "6 Days / Week (Microcycles with 2x daily options)",
    "weeklySchedule": [
      {
        "dayNumber": 1,
        "dayName": "Day 1 - Max Effort Upper",
        "focus": "Explosive Bench & Pull",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_barbell_deadlift"
        ],
        "exercises": [
          {
            "exerciseId": "ex_barbell_bench_press",
            "exerciseName": "Barbell Bench Press",
            "targetMuscle": "Chest",
            "sets": 5,
            "reps": "3-5",
            "restSec": 180
          },
          {
            "exerciseId": "ex_barbell_deadlift",
            "exerciseName": "Deadlift Speed Sets",
            "targetMuscle": "Back",
            "sets": 5,
            "reps": "3",
            "restSec": 120
          }
        ]
      }
    ],
    "nutritionTips": [
      "Weighed macro tracking with timed intra-workout amino acids, cyclic dextrins, and electrolytes."
    ],
    "recoveryProtocol": [
      "Sleep monitoring with WHOOP/Oura consistency score targets above 90%, daily lymphatic drainage."
    ],
    "title": "Elite Athletic Performance & Body Recomposition",
    "fitnessLevel": "Professional",
    "tier": "Professional",
    "daysPerWeek": 1,
    "estimatedMinutesPerSession": 50,
    "estimatedDurationMin": 50,
    "schedule": [
      {
        "dayNumber": 1,
        "dayName": "Day 1 - Max Effort Upper",
        "focus": "Explosive Bench & Pull",
        "isRestDay": false,
        "exerciseIds": [
          "ex_barbell_bench_press",
          "ex_barbell_deadlift"
        ]
      }
    ],
    "exercises": [
      {
        "exerciseId": "ex_barbell_bench_press",
        "exerciseName": "Barbell Bench Press",
        "targetMuscle": "Chest",
        "sets": 5,
        "reps": "3-5",
        "restSec": 180
      },
      {
        "exerciseId": "ex_barbell_deadlift",
        "exerciseName": "Deadlift Speed Sets",
        "targetMuscle": "Back",
        "sets": 5,
        "reps": "3",
        "restSec": 120
      }
    ]
  }
];
