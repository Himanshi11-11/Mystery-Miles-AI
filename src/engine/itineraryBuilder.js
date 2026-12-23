/**
 * Generates a personalized day-by-day itinerary adapted to trip duration,
 * user pace, selected interests, accessibility needs, and dietary profile.
 */

export function buildPersonalizedItinerary(recommendation, profile, selectedStay) {
  const { destination, costBreakdown } = recommendation;
  const days = Math.max(2, Math.min(14, Number(profile.durationDays) || 4));
  const pace = profile.pace || 'balanced';
  const userInterests = profile.interests || [];
  const needsAccessible =
    (profile.accessibility || []).includes('step_free') ||
    (profile.accessibility || []).includes('minimal_trekking') ||
    (profile.accessibility || []).includes('senior_friendly');

  // Sort activity pool by accessibility + interest relevance
  const scoredPool = [...destination.activitiesPool].sort((a, b) => {
    if (needsAccessible && a.accessible !== b.accessible) {
      return a.accessible ? -1 : 1;
    }
    const aHits = a.tags.filter((t) => userInterests.includes(t)).length;
    const bHits = b.tags.filter((t) => userInterests.includes(t)).length;
    return bHits - aHits;
  });

  const dietaryTag = profile.dietary && profile.dietary !== 'no_restrictions'
    ? profile.dietary.replace('_', ' ')
    : 'local culinary';

  const stayName = selectedStay ? selectedStay.name : 'your selected stay';
  const itinerary = [];
  let poolCursor = 0;

  const pickActivity = () => {
    const item = scoredPool[poolCursor % scoredPool.length];
    poolCursor += 1;
    return item;
  };

  for (let dayNum = 1; dayNum <= days; dayNum += 1) {
    const slots = [];

    if (dayNum === 1) {
      slots.push({
        time: 'Arrival & Check-In',
        title: `Arrive from ${costBreakdown.transportInfo.originLabel} & settle into ${stayName}`,
        detail: `Estimated ${costBreakdown.transportInfo.primary.oneWayHours}h transit (${costBreakdown.transportInfo.primary.label}). Take time to freshen up and orient around ${selectedStay ? selectedStay.locationArea : destination.name}.`
      });
      const gentle = scoredPool.find((a) => a.accessible) || pickActivity();
      slots.push({
        time: 'Late Afternoon / Evening',
        title: gentle.title,
        detail: `${gentle.note}. Easy first-evening rhythm followed by a ${dietaryTag} dinner nearby.`
      });
    } else if (dayNum === days) {
      slots.push({
        time: 'Morning',
        title: 'Unhurried Breakfast & Local Souvenir / Market Stroll',
        detail: `Enjoy a relaxed final morning near ${stayName} with local coffee/tea and neighborhood crafts.`
      });
      slots.push({
        time: 'Departure',
        title: `Return Journey to ${costBreakdown.transportInfo.originLabel}`,
        detail: `Allow buffer time for local transfer before boarding your ${costBreakdown.transportInfo.primary.label}.`
      });
    } else {
      const morningAct = pickActivity();
      slots.push({
        time: 'Morning',
        title: morningAct.title,
        detail: `${morningAct.note}. Best enjoyed in cooler morning hours.`
      });

      if (pace === 'relaxed') {
        slots.push({
          time: 'Afternoon',
          title: 'Slow Lunch & Downtime',
          detail: `Unrushed ${dietaryTag} lunch, afternoon rest at ${stayName}, or quiet neighborhood reading/café time.`
        });
      } else {
        const afternoonAct = pickActivity();
        slots.push({
          time: 'Afternoon',
          title: afternoonAct.title,
          detail: `${afternoonAct.note}. Pair with a local ${dietaryTag} lunch stop.`
        });
      }

      if (pace === 'packed') {
        const eveningAct = pickActivity();
        slots.push({
          time: 'Evening',
          title: eveningAct.title,
          detail: `${eveningAct.note}. Wrap up with local evening eats.`
        });
      } else {
        slots.push({
          time: 'Evening',
          title: `Golden-Hour Walk & ${dietaryTag[0].toUpperCase() + dietaryTag.slice(1)} Dinner`,
          detail: `Keep evening plans flexible based on energy and local weather.`
        });
      }
    }

    itinerary.push({
      day: dayNum,
      theme:
        dayNum === 1
          ? 'Arrival & Gentle Orientation'
          : dayNum === days
            ? 'Slow Morning & Departure'
            : `Day ${dayNum} — ${destination.name} Exploration`,
      slots
    });
  }

  return itinerary;
}
