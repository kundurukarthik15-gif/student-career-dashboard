-- Seed data: 6 realistic students across class levels, streams, and interests

insert into public.students (name, class_level, stream, interests)
values
  ('Aarav Sharma', 'XII', 'Science PCM', array['Software Engineering', 'Artificial Intelligence', 'Robotics']),
  ('Diya Nair', 'XI', 'Science PCB', array['Biotechnology', 'Clinical Research', 'Medicine']),
  ('Rohan Kulkarni', 'XII', 'Commerce', array['Financial Analysis', 'Investment Banking', 'Economics']),
  ('Ananya Verma', 'XI', 'Arts/Humanities', array['Journalism', 'Public Policy', 'International Relations']),
  ('Kabir Mehta', 'XI', 'Science PCM', array['Aerospace Engineering', 'Data Science', 'Renewable Energy']),
  ('Meera Iyer', 'XII', 'Arts/Humanities', array['UI/UX Design', 'Psychology', 'Digital Media']);



