import { supabase } from '@supabase/supabase-js';

export const NOTE_NAMES = [
    'C', 'C#', 'D', 'D#', 'E', 'F',
    'F#', 'G', 'G#', 'A', 'A#', 'B'
];

export async function getChordDatabase() {

    const { data, error } = await supabase
        .from('difficulties')
        .select(`
            name,
            time_per_chord,
            chords (
                name,
                pitch_classes
            )
        `);

    if (error) {
        throw error;
    }

    const chordDatabase = {};

    for (const difficulty of data) {

        chordDatabase[difficulty.name] = {
            timePerChord: difficulty.time_per_chord,

            chords: difficulty.chords.map(chord => ({
                name: chord.name,
                pitchClasses: chord.pitch_classes
            }))
        };
    }

    return chordDatabase;
}