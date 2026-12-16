from kittenml import KittenASR

asr = KittenASR("KittenML/kitten-asr-tiny")
print(asr.transcribe("audio.mp3"))

# The detected language alongside the transcript.
result = asr.transcribe_detailed("audio.mp3")[0]
print(result.language, result.text)
