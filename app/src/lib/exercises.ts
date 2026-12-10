// Example workouts to get ideas from. Starting points, not medical advice: start light and stop if
// something hurts. Each entry is shown as sets x reps, or as a time.
export type Style = "bodyweight" | "gym";
export type Part = "chest" | "back" | "shoulders" | "arms" | "legs" | "core";

export interface Exercise { name: string; sets: string; tip: string }

export const PARTS: { id: Part; label: string }[] = [
  { id: "chest", label: "Chest" },
  { id: "back", label: "Back" },
  { id: "shoulders", label: "Shoulders" },
  { id: "arms", label: "Arms" },
  { id: "legs", label: "Legs" },
  { id: "core", label: "Core" },
];

export const STYLES: { id: Style; label: string; blurb: string }[] = [
  { id: "bodyweight", label: "Body weight", blurb: "No equipment. Home, dorm or park." },
  { id: "gym", label: "Gym", blurb: "Barbells, dumbbells and machines." },
];

export const EXERCISES: Record<Style, Record<Part, Exercise[]>> = {
  bodyweight: {
    chest: [
      { name: "Push-ups", sets: "3 x 8-15", tip: "Body in one straight line, chest to just above the floor." },
      { name: "Wide push-ups", sets: "3 x 8-12", tip: "Hands a little wider than shoulders." },
      { name: "Decline push-ups", sets: "3 x 6-12", tip: "Feet on a chair or bed to load the upper chest." },
      { name: "Chair dips", sets: "3 x 8-12", tip: "Keep your back close to the chair and elbows pointing back." },
    ],
    back: [
      { name: "Superman holds", sets: "3 x 30 sec", tip: "Lift arms and legs together and squeeze your back." },
      { name: "Doorway rows", sets: "3 x 10-12", tip: "Hold both sides of a sturdy door frame and lean back, then pull in." },
      { name: "Reverse snow angels", sets: "3 x 12", tip: "Lie face down and sweep your arms from hips to overhead." },
      { name: "Pull-ups or chin-ups", sets: "3 x 3-8", tip: "Use a bar or strong ledge. Lower slowly if you cannot pull up yet." },
    ],
    shoulders: [
      { name: "Pike push-ups", sets: "3 x 6-12", tip: "Hips high in an upside-down V, lower your head toward the floor." },
      { name: "Plank shoulder taps", sets: "3 x 20 taps", tip: "Keep your hips still as you tap each shoulder." },
      { name: "Wall walks", sets: "3 x 4-6", tip: "Walk your feet up a wall and hands toward it." },
      { name: "Arm circles", sets: "2 x 30 sec", tip: "Small fast circles, then big slow ones." },
    ],
    arms: [
      { name: "Diamond push-ups", sets: "3 x 6-12", tip: "Hands close together to hit your triceps." },
      { name: "Bench dips", sets: "3 x 10-15", tip: "Go down until your upper arms are about level." },
      { name: "Towel curls", sets: "3 x 12", tip: "Stand on a towel and pull its ends up against your own resistance." },
      { name: "Close-grip chin-ups", sets: "3 x 3-8", tip: "Palms toward you, hands close together for more biceps." },
    ],
    legs: [
      { name: "Squats", sets: "3 x 12-20", tip: "Weight on your heels, knees in line with your toes." },
      { name: "Walking lunges", sets: "3 x 10 each leg", tip: "Take a long step and lower your back knee close to the floor." },
      { name: "Glute bridges", sets: "3 x 15", tip: "Squeeze at the top for one second." },
      { name: "Calf raises", sets: "3 x 15-20", tip: "Rise slowly, stand on a step for more range." },
    ],
    core: [
      { name: "Plank", sets: "3 x 30-60 sec", tip: "Squeeze your glutes and do not let your hips sag." },
      { name: "Dead bugs", sets: "3 x 10 each side", tip: "Press your lower back into the floor the whole time." },
      { name: "Bicycle crunches", sets: "3 x 20", tip: "Slow and controlled, elbow to opposite knee." },
      { name: "Leg raises", sets: "3 x 10-15", tip: "Lower your legs slowly, without arching your back." },
    ],
  },
  gym: {
    chest: [
      { name: "Barbell bench press", sets: "4 x 6-10", tip: "Shoulder blades pinched back, feet planted. Use a spotter for heavy sets." },
      { name: "Incline dumbbell press", sets: "3 x 8-12", tip: "Bench at about 30 degrees." },
      { name: "Cable fly", sets: "3 x 12-15", tip: "Slight bend in the elbows, squeeze in front of your chest." },
      { name: "Chest press machine", sets: "3 x 10-12", tip: "A good way to push close to failure safely." },
    ],
    back: [
      { name: "Lat pulldown", sets: "4 x 8-12", tip: "Pull the bar to your upper chest, elbows down." },
      { name: "Seated cable row", sets: "3 x 10-12", tip: "Keep your chest tall and pull to your belly button." },
      { name: "Bent-over barbell row", sets: "4 x 6-10", tip: "Flat back, hinge at the hips." },
      { name: "Single-arm dumbbell row", sets: "3 x 10 each", tip: "Support yourself on a bench and pull toward your hip." },
    ],
    shoulders: [
      { name: "Overhead dumbbell press", sets: "4 x 6-10", tip: "Do not arch your lower back." },
      { name: "Lateral raises", sets: "3 x 12-15", tip: "Lift out to the sides to shoulder height with light weights." },
      { name: "Face pulls", sets: "3 x 12-15", tip: "Pull the rope to your forehead with elbows high." },
      { name: "Machine shoulder press", sets: "3 x 10-12", tip: "Adjust the seat so the handles start at shoulder height." },
    ],
    arms: [
      { name: "Barbell or dumbbell curls", sets: "3 x 8-12", tip: "Keep elbows by your sides and do not swing." },
      { name: "Hammer curls", sets: "3 x 10-12", tip: "Palms facing each other, works the forearm too." },
      { name: "Cable triceps pushdown", sets: "3 x 10-15", tip: "Lock your elbows in and press down fully." },
      { name: "Overhead triceps extension", sets: "3 x 10-12", tip: "Lower behind your head slowly." },
    ],
    legs: [
      { name: "Barbell back squat", sets: "4 x 5-8", tip: "Brace your core and go as deep as you can with good form." },
      { name: "Romanian deadlift", sets: "3 x 8-10", tip: "Push your hips back and feel your hamstrings stretch." },
      { name: "Leg press", sets: "3 x 10-12", tip: "Feet shoulder-width, do not lock your knees at the top." },
      { name: "Leg curl and calf raise", sets: "3 x 12-15 each", tip: "Slow on the way down." },
    ],
    core: [
      { name: "Cable crunch", sets: "3 x 12-15", tip: "Curl your ribs toward your hips, not just bend at the hips." },
      { name: "Hanging knee raise", sets: "3 x 10-15", tip: "Do not swing, lift with your abs." },
      { name: "Ab wheel rollout", sets: "3 x 8-10", tip: "Start from your knees and stop before your back sags." },
      { name: "Pallof press", sets: "3 x 10 each side", tip: "Resist the cable twisting you." },
    ],
  },
};
