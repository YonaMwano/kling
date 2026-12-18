import { CompositionData } from "@/lib/types";

function luaString(value: string) {
  return `"${value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n")
    .replace(/\t/g, "\\t")}"`;
}

export function createRobloxStudioScript(composition: CompositionData) {
  const sceneData = composition.scenes
    .map(
      (scene) => `  {
    title = ${luaString(scene.description)},
    dialogue = ${luaString(scene.dialogue)},
    background = ${luaString(scene.background)},
    action = ${luaString(scene.characterAction)},
    camera = ${luaString(scene.camera)},
    soundCue = ${luaString(scene.soundCue || "pop")},
  }`
    )
    .join(",\n");

  return `-- Generated Roblox story set
-- Paste this script into the Roblox Studio Command Bar and press Enter.
local Workspace = game:GetService("Workspace")
local oldSet = Workspace:FindFirstChild("AIStorySet")
if oldSet then oldSet:Destroy() end

local root = Instance.new("Folder")
root.Name = "AIStorySet"
root.Parent = Workspace

local scenes = {
${sceneData}
}

local palettes = {
  town = Color3.fromRGB(105, 190, 235),
  park = Color3.fromRGB(70, 165, 100),
  street = Color3.fromRGB(75, 90, 110),
  room = Color3.fromRGB(220, 190, 145),
  sky = Color3.fromRGB(80, 155, 245),
  school = Color3.fromRGB(210, 185, 140),
  obby = Color3.fromRGB(100, 40, 100),
  beach = Color3.fromRGB(230, 195, 125),
  castle = Color3.fromRGB(175, 185, 200),
}

local function makePart(parent, name, size, position, color, material)
  local part = Instance.new("Part")
  part.Name = name
  part.Size = size
  part.Position = position
  part.Color = color
  part.Material = material or Enum.Material.SmoothPlastic
  part.Anchored = true
  part.TopSurface = Enum.SurfaceType.Smooth
  part.BottomSurface = Enum.SurfaceType.Smooth
  part.Parent = parent
  return part
end

for index, scene in ipairs(scenes) do
  local offset = Vector3.new((index - 1) * 55, 0, 0)
  local stage = Instance.new("Model")
  stage.Name = string.format("Scene_%02d_%s", index, scene.background)
  stage:SetAttribute("Dialogue", scene.dialogue)
  stage:SetAttribute("CharacterAction", scene.action)
  stage:SetAttribute("CameraShot", scene.camera)
  stage:SetAttribute("SoundCue", scene.soundCue)
  stage.Parent = root

  local theme = palettes[scene.background] or palettes.town
  makePart(stage, "StageFloor", Vector3.new(36, 1, 36), offset, theme, Enum.Material.SmoothPlastic)
  makePart(stage, "Backdrop", Vector3.new(36, 16, 1), offset + Vector3.new(0, 8, -15), theme:Lerp(Color3.new(1, 1, 1), 0.35))

  if scene.background == "obby" then
    for step = 1, 6 do
      local color = Color3.fromHSV((step - 1) / 6, 0.8, 1)
      makePart(stage, "ObbyStep_" .. step, Vector3.new(5, 1, 5), offset + Vector3.new((step % 2 == 0 and 5 or -5), step * 1.2, -step * 4), color)
    end
    makePart(stage, "Lava", Vector3.new(30, 0.4, 22), offset + Vector3.new(0, -0.3, -9), Color3.fromRGB(235, 45, 70), Enum.Material.Neon)
  elseif scene.background == "school" then
    makePart(stage, "Chalkboard", Vector3.new(14, 7, 0.5), offset + Vector3.new(0, 7, -13), Color3.fromRGB(35, 105, 75))
    for desk = 1, 4 do
      local x = (desk - 2.5) * 6
      makePart(stage, "Desk_" .. desk, Vector3.new(4, 0.5, 3), offset + Vector3.new(x, 3, -3), Color3.fromRGB(180, 120, 65))
    end
  elseif scene.background == "beach" then
    makePart(stage, "Ocean", Vector3.new(36, 0.5, 14), offset + Vector3.new(0, 0.8, -11), Color3.fromRGB(35, 165, 210), Enum.Material.Glass)
    makePart(stage, "PalmTrunk", Vector3.new(1, 12, 1), offset + Vector3.new(-11, 6, -6), Color3.fromRGB(135, 85, 45), Enum.Material.Wood)
    makePart(stage, "PalmLeaves", Vector3.new(10, 1, 3), offset + Vector3.new(-11, 12, -6), Color3.fromRGB(35, 145, 75), Enum.Material.Grass)
  elseif scene.background == "castle" then
    for side = -1, 1, 2 do
      makePart(stage, "CastleTower", Vector3.new(6, 14, 6), offset + Vector3.new(side * 12, 7.5, -11), Color3.fromRGB(185, 195, 210), Enum.Material.Slate)
      local roof = makePart(stage, "TowerRoof", Vector3.new(7, 1, 7), offset + Vector3.new(side * 12, 15, -11), Color3.fromRGB(185, 45, 55))
      roof.Shape = Enum.PartType.Cylinder
    end
    makePart(stage, "CastleGate", Vector3.new(8, 10, 1), offset + Vector3.new(0, 5, -14), Color3.fromRGB(100, 65, 40), Enum.Material.Wood)
  else
    for building = 1, 3 do
      local x = (building - 2) * 12
      makePart(stage, "Building_" .. building, Vector3.new(8, 12 + building * 2, 6), offset + Vector3.new(x, 6 + building, -12), Color3.fromHSV(building / 3, 0.7, 0.95))
    end
  end

  local avatar = Instance.new("Model")
  avatar.Name = "BlockyStoryCharacter"
  avatar.Parent = stage
  local characterPosition = offset + Vector3.new(0, 3, 0)
  makePart(avatar, "Torso", Vector3.new(3, 3.5, 1.5), characterPosition, Color3.fromRGB(0, 162, 255))
  makePart(avatar, "Head", Vector3.new(2.4, 2.4, 2.4), characterPosition + Vector3.new(0, 3, 0), Color3.fromRGB(255, 219, 172))
  makePart(avatar, "LeftArm", Vector3.new(1, 3, 1), characterPosition + Vector3.new(-2, 0, 0), Color3.fromRGB(0, 162, 255))
  makePart(avatar, "RightArm", Vector3.new(1, 3, 1), characterPosition + Vector3.new(2, 0, 0), Color3.fromRGB(0, 162, 255))
  makePart(avatar, "LeftLeg", Vector3.new(1.1, 2.5, 1.1), characterPosition + Vector3.new(-0.7, -3, 0), Color3.fromRGB(44, 62, 80))
  makePart(avatar, "RightLeg", Vector3.new(1.1, 2.5, 1.1), characterPosition + Vector3.new(0.7, -3, 0), Color3.fromRGB(44, 62, 80))
end

print("Built " .. #scenes .. " Roblox story stages in Workspace.AIStorySet")
`;
}
