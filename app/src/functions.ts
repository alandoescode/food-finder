export function normalizeTime({ recordedTime }: { recordedTime: Date }) {
    const now = new Date()
    let difference = ((now.getTime() - recordedTime.getTime())/1000)/60 //minutes
    let suffix = 'm'

    if (difference > 60) {
        difference /= 60 //hours
        suffix = 'h'
        
        if (difference > 24) {
            difference /= 24 //days
            suffix = 'd'
        }
    }

    return Math.round(difference) + suffix
}