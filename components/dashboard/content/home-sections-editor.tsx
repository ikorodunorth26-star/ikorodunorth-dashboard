"use client"

import {
  FeaturedImageField,
  type ImageDraft,
} from "@/components/dashboard/content/media-fields"
import { defaultMapPlaces, type MapPlaceDefault } from "@/lib/map-defaults"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export type SectionCopy = {
  eyebrow: string
  title: string
  description: string
  cta: string
}

export type TeamCardDraft = {
  key: string
  name: string
  role: string
  href: string
  portraitMode: "cutout" | "photo"
  image: ImageDraft | null
}

export type WardCardDraft = {
  key: string
  code: string
  name: string
  tag: string
  landmarks: string
  href: string
  image: ImageDraft | null
}

export type DepartmentCardDraft = {
  key: string
  title: string
  category: string
  description: string
  responsibleLead: string
  href: string
}

export type AnnouncementLinkDraft = {
  key: string
  title: string
  summary: string
  href: string
}

export type MapPlaceDraft = MapPlaceDefault & { key: string }

export type HomeSectionsDraft = {
  projects: SectionCopy
  departments: SectionCopy
  announcements: SectionCopy
  chairman: {
    eyebrow: string
    title: string
    paragraphs: string
    cta: string
    name: string
    role: string
  }
  wards: SectionCopy
  team: SectionCopy
  map: SectionCopy
  teamCards: TeamCardDraft[]
  wardCards: WardCardDraft[]
  featuredDepartments: DepartmentCardDraft[]
  announcementLinks: AnnouncementLinkDraft[]
  mapPlaces: MapPlaceDraft[]
  mapCategories: Array<{ id: string; label: string }>
}

function SectionFields({
  id,
  title,
  value,
  onChange,
  showCta = true,
}: {
  id: string
  title: string
  value: SectionCopy
  onChange: (next: SectionCopy) => void
  showCta?: boolean
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-eyebrow`}>Small heading</Label>
          <Input
            id={`${id}-eyebrow`}
            value={value.eyebrow}
            onChange={(event) => onChange({ ...value, eyebrow: event.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-title`}>Title</Label>
          <Textarea
            id={`${id}-title`}
            rows={2}
            value={value.title}
            onChange={(event) => onChange({ ...value, title: event.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <Label htmlFor={`${id}-description`}>Description</Label>
          <Textarea
            id={`${id}-description`}
            rows={3}
            value={value.description}
            onChange={(event) =>
              onChange({ ...value, description: event.target.value })
            }
          />
        </div>
        {showCta ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-cta`}>Button label</Label>
            <Input
              id={`${id}-cta`}
              value={value.cta}
              onChange={(event) => onChange({ ...value, cta: event.target.value })}
            />
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function HomeSectionsEditor({
  value,
  onChange,
}: {
  value: HomeSectionsDraft
  onChange: (next: HomeSectionsDraft) => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <SectionFields
        id="home-projects"
        title="Projects section"
        value={value.projects}
        onChange={(projects) => onChange({ ...value, projects })}
      />
      <SectionFields
        id="home-departments"
        title="Departments section"
        value={value.departments}
        onChange={(departments) => onChange({ ...value, departments })}
      />
      <SectionFields
        id="home-announcements"
        title="Announcements section"
        value={value.announcements}
        onChange={(announcements) => onChange({ ...value, announcements })}
      />
      <Card>
        <CardHeader>
          <CardTitle>Chairman message</CardTitle>
          <CardDescription>
            The message visitors read under the homepage announcements. The chairman portrait stays with the Executive Council record.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="home-chairman-name">Display name</Label>
              <Input
                id="home-chairman-name"
                value={value.chairman.name}
                onChange={(event) =>
                  onChange({
                    ...value,
                    chairman: { ...value.chairman, name: event.target.value },
                  })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="home-chairman-role">Role</Label>
              <Input
                id="home-chairman-role"
                value={value.chairman.role}
                onChange={(event) =>
                  onChange({
                    ...value,
                    chairman: { ...value.chairman, role: event.target.value },
                  })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="home-chairman-eyebrow">Small heading</Label>
              <Input
                id="home-chairman-eyebrow"
                value={value.chairman.eyebrow}
                onChange={(event) =>
                  onChange({
                    ...value,
                    chairman: { ...value.chairman, eyebrow: event.target.value },
                  })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="home-chairman-title">Title</Label>
              <Input
                id="home-chairman-title"
                value={value.chairman.title}
                onChange={(event) =>
                  onChange({
                    ...value,
                    chairman: { ...value.chairman, title: event.target.value },
                  })
                }
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="home-chairman-paragraphs">Message</Label>
            <Textarea
              id="home-chairman-paragraphs"
              rows={8}
              value={value.chairman.paragraphs}
              onChange={(event) =>
                onChange({
                  ...value,
                  chairman: { ...value.chairman, paragraphs: event.target.value },
                })
              }
            />
            <p className="text-xs text-muted-foreground">Separate paragraphs with a blank line.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="home-chairman-cta">Button label</Label>
            <Input
              id="home-chairman-cta"
              value={value.chairman.cta}
              onChange={(event) =>
                onChange({
                  ...value,
                  chairman: { ...value.chairman, cta: event.target.value },
                })
              }
            />
          </div>
        </CardContent>
      </Card>
      <SectionFields
        id="home-wards"
        title="Wards section"
        value={value.wards}
        onChange={(wards) => onChange({ ...value, wards })}
        showCta={false}
      />
      <SectionFields
        id="home-team"
        title="Team section"
        value={value.team}
        onChange={(team) => onChange({ ...value, team })}
      />
      <SectionFields
        id="home-map"
        title="Map section"
        value={value.map}
        onChange={(map) => onChange({ ...value, map })}
      />

      <Card>
        <CardHeader>
          <CardTitle>Homepage team cards</CardTitle>
          <CardDescription>The people shown in the homepage team row.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {value.teamCards.map((card, index) => (
            <div key={card.key} className="flex flex-col gap-3 rounded-xl border p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`team-name-${card.key}`}>Name</Label>
                  <Input
                    id={`team-name-${card.key}`}
                    value={card.name}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        teamCards: value.teamCards.map((item) =>
                          item.key === card.key ? { ...item, name: event.target.value } : item
                        ),
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`team-role-${card.key}`}>Role</Label>
                  <Input
                    id={`team-role-${card.key}`}
                    value={card.role}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        teamCards: value.teamCards.map((item) =>
                          item.key === card.key ? { ...item, role: event.target.value } : item
                        ),
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`team-href-${card.key}`}>Link</Label>
                  <Input
                    id={`team-href-${card.key}`}
                    value={card.href}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        teamCards: value.teamCards.map((item) =>
                          item.key === card.key ? { ...item, href: event.target.value } : item
                        ),
                      })
                    }
                  />
                </div>
              </div>
              <FeaturedImageField
                title={card.name || `Team member ${index + 1}`}
                image={card.image}
                onImage={(image) =>
                  onChange({
                    ...value,
                    teamCards: value.teamCards.map((item) =>
                      item.key === card.key ? { ...item, image } : item
                    ),
                  })
                }
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  onChange({
                    ...value,
                    teamCards: value.teamCards.filter((item) => item.key !== card.key),
                  })
                }
              >
                Remove card
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onChange({
                ...value,
                teamCards: [
                  ...value.teamCards,
                  {
                    key: crypto.randomUUID(),
                    name: "",
                    role: "",
                    href: "/government/executive-council",
                    portraitMode: "photo",
                    image: null,
                  },
                ],
              })
            }
          >
            Add team card
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Homepage ward cards</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {value.wardCards.map((card, index) => (
            <div key={card.key} className="flex flex-col gap-3 rounded-xl border p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`ward-code-${card.key}`}>Ward code</Label>
                  <Input
                    id={`ward-code-${card.key}`}
                    value={card.code}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        wardCards: value.wardCards.map((item) =>
                          item.key === card.key ? { ...item, code: event.target.value } : item
                        ),
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`ward-name-${card.key}`}>Ward name</Label>
                  <Input
                    id={`ward-name-${card.key}`}
                    value={card.name}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        wardCards: value.wardCards.map((item) =>
                          item.key === card.key ? { ...item, name: event.target.value } : item
                        ),
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`ward-tag-${card.key}`}>Short label</Label>
                  <Input
                    id={`ward-tag-${card.key}`}
                    value={card.tag}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        wardCards: value.wardCards.map((item) =>
                          item.key === card.key ? { ...item, tag: event.target.value } : item
                        ),
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`ward-href-${card.key}`}>Link</Label>
                  <Input
                    id={`ward-href-${card.key}`}
                    value={card.href}
                    onChange={(event) =>
                      onChange({
                        ...value,
                        wardCards: value.wardCards.map((item) =>
                          item.key === card.key ? { ...item, href: event.target.value } : item
                        ),
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`ward-landmarks-${card.key}`}>Places named on the card</Label>
                <Input
                  id={`ward-landmarks-${card.key}`}
                  value={card.landmarks}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      wardCards: value.wardCards.map((item) =>
                        item.key === card.key
                          ? { ...item, landmarks: event.target.value }
                          : item
                      ),
                    })
                  }
                />
              </div>
              <FeaturedImageField
                title={card.name || `Ward ${index + 1}`}
                image={card.image}
                onImage={(image) =>
                  onChange({
                    ...value,
                    wardCards: value.wardCards.map((item) =>
                      item.key === card.key ? { ...item, image } : item
                    ),
                  })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Homepage department cards</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {value.featuredDepartments.map((card) => (
            <div key={card.key} className="grid gap-3 rounded-xl border p-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`dept-title-${card.key}`}>Title</Label>
                <Input
                  id={`dept-title-${card.key}`}
                  value={card.title}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      featuredDepartments: value.featuredDepartments.map((item) =>
                        item.key === card.key ? { ...item, title: event.target.value } : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`dept-category-${card.key}`}>Category</Label>
                <Input
                  id={`dept-category-${card.key}`}
                  value={card.category}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      featuredDepartments: value.featuredDepartments.map((item) =>
                        item.key === card.key
                          ? { ...item, category: event.target.value }
                          : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor={`dept-description-${card.key}`}>Description</Label>
                <Textarea
                  id={`dept-description-${card.key}`}
                  rows={3}
                  value={card.description}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      featuredDepartments: value.featuredDepartments.map((item) =>
                        item.key === card.key
                          ? { ...item, description: event.target.value }
                          : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`dept-lead-${card.key}`}>Who leads this office</Label>
                <Input
                  id={`dept-lead-${card.key}`}
                  value={card.responsibleLead}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      featuredDepartments: value.featuredDepartments.map((item) =>
                        item.key === card.key
                          ? { ...item, responsibleLead: event.target.value }
                          : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`dept-href-${card.key}`}>Link</Label>
                <Input
                  id={`dept-href-${card.key}`}
                  value={card.href}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      featuredDepartments: value.featuredDepartments.map((item) =>
                        item.key === card.key ? { ...item, href: event.target.value } : item
                      ),
                    })
                  }
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Homepage announcement links</CardTitle>
          <CardDescription>
            Stored announcement list kept with the home page. The live homepage uses published news stories when they are available.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {value.announcementLinks.map((item) => (
            <div key={item.key} className="flex flex-col gap-3 rounded-xl border p-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`announcement-title-${item.key}`}>Title</Label>
                <Input
                  id={`announcement-title-${item.key}`}
                  value={item.title}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      announcementLinks: value.announcementLinks.map((link) =>
                        link.key === item.key
                          ? { ...link, title: event.target.value }
                          : link
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`announcement-summary-${item.key}`}>Summary</Label>
                <Textarea
                  id={`announcement-summary-${item.key}`}
                  rows={3}
                  value={item.summary}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      announcementLinks: value.announcementLinks.map((link) =>
                        link.key === item.key
                          ? { ...link, summary: event.target.value }
                          : link
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`announcement-href-${item.key}`}>Link</Label>
                <Input
                  id={`announcement-href-${item.key}`}
                  value={item.href}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      announcementLinks: value.announcementLinks.map((link) =>
                        link.key === item.key
                          ? { ...link, href: event.target.value }
                          : link
                      ),
                    })
                  }
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Map category labels</CardTitle>
          <CardDescription>
            Names visitors see beside the homepage map filters.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {value.mapCategories.map((category) => (
            <div key={category.id} className="flex flex-col gap-2">
              <Label htmlFor={`map-category-label-${category.id}`}>
                {category.label || "Category label"}
              </Label>
              <Input
                id={`map-category-label-${category.id}`}
                value={category.label}
                onChange={(event) =>
                  onChange({
                    ...value,
                    mapCategories: value.mapCategories.map((item) =>
                      item.id === category.id
                        ? { ...item, label: event.target.value }
                        : item
                    ),
                  })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Map places</CardTitle>
          <CardDescription>
            Places shown on the homepage map. Latitude and longitude place each marker.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {value.mapPlaces.map((place) => (
            <div key={place.key} className="grid gap-3 rounded-xl border p-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`map-name-${place.key}`}>Name</Label>
                <Input
                  id={`map-name-${place.key}`}
                  value={place.name}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      mapPlaces: value.mapPlaces.map((item) =>
                        item.key === place.key ? { ...item, name: event.target.value } : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`map-category-${place.key}`}>Category</Label>
                <select
                  id={`map-category-${place.key}`}
                  className="h-9 rounded-md border bg-background px-3 text-sm"
                  value={place.category}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      mapPlaces: value.mapPlaces.map((item) =>
                        item.key === place.key
                          ? {
                              ...item,
                              category: event.target.value as MapPlaceDefault["category"],
                            }
                          : item
                      ),
                    })
                  }
                >
                  {value.mapCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor={`map-address-${place.key}`}>Address</Label>
                <Input
                  id={`map-address-${place.key}`}
                  value={place.address}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      mapPlaces: value.mapPlaces.map((item) =>
                        item.key === place.key
                          ? { ...item, address: event.target.value }
                          : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`map-lat-${place.key}`}>Latitude</Label>
                <Input
                  id={`map-lat-${place.key}`}
                  value={String(place.lat)}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      mapPlaces: value.mapPlaces.map((item) =>
                        item.key === place.key
                          ? { ...item, lat: Number(event.target.value) }
                          : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`map-lng-${place.key}`}>Longitude</Label>
                <Input
                  id={`map-lng-${place.key}`}
                  value={String(place.lng)}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      mapPlaces: value.mapPlaces.map((item) =>
                        item.key === place.key
                          ? { ...item, lng: Number(event.target.value) }
                          : item
                      ),
                    })
                  }
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  onChange({
                    ...value,
                    mapPlaces: value.mapPlaces.filter((item) => item.key !== place.key),
                  })
                }
              >
                Remove place
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onChange({
                ...value,
                mapPlaces: [
                  ...value.mapPlaces,
                  {
                    key: crypto.randomUUID(),
                    id: crypto.randomUUID(),
                    name: "",
                    address: "",
                    category: "government",
                    lat: 6.65,
                    lng: 3.55,
                  },
                ],
              })
            }
          >
            Add map place
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export function defaultHomeMapPlaces(): MapPlaceDraft[] {
  return defaultMapPlaces.map((place) => ({ ...place, key: place.id }))
}
